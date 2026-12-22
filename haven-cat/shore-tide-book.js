import {
  at,
  box,
  flat,
  egg,
  rod,
  ring,
  cyl,
  disc,
  cedar,
  brass,
  blue,
  dice,
  paint,
  laid,
  plaque,
  shade,
} from './shore-art.js';
import { basins, tenants, pools, marks, feet as H, paddle, footprint } from './shore-shells.js';
import { view } from './shore-company.js';
import { camera } from './engine.js';
const { PI, sin, cos, hypot, max, atan, atan2 } = Math;
const tones = ['#ac4630', '#be7f35', '#287373'];
function seal(c, i, x, y, r, ink) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  c.fillStyle = ink;
  if (i === 0) {
    c.beginPath();
    for (let j = 0; j < 10; j++) {
      const a = (PI * j) / 5,
        b = j % 2 ? 0.442 : 0.947;
      c.lineTo(b * sin(a), -b * cos(a));
    }
    c.closePath();
    c.fill();
  } else if (i === 1) {
    c.fill(new Path2D('M .58 -.64 A .819 .819 0 1 0 .7 .458 Q -.55 .69 -.28 -.42 Q -.11 -.83 .58 -.64'));
  } else {
    c.beginPath();
    c.arc(0, 0, 0.572, 0, 2 * PI);
    c.fill();
    for (let j = 0; j < 12; j++) {
      c.rotate(PI / 6);
      c.fillRect(-0.057, 0.676, 0.114, 0.319);
    }
  }
  c.restore();
}
function plate(i) {
  return paint('shell/' + i, 160, 160, (c) => {
    c.fillStyle = tones[i];
    c.fillRect(0, 0, 160, 160);
    c.strokeStyle = '#eed6a1';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(80, 80, 69, 0, 2 * PI);
    c.stroke();
    seal(c, i, 80, 80, 62, '#ffeeca');
  });
}
const shells = ['striped', 'cream', 'blue'];
function fieldNotes(c, w, h) {
  c.fillStyle = '#eeddb6';
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#cfb580';
  c.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    c.beginPath();
    c.moveTo(0, i * 43 + 14);
    c.lineTo(w, i * 43 + 14);
    c.stroke();
  }
  c.lineWidth = 3;
  c.strokeStyle = '#b76f51';
  c.beginPath();
  c.moveTo(63, 0);
  c.lineTo(63, h);
  c.stroke();
  c.fillStyle = '#295257';
  c.textAlign = 'center';
  c.font = 'italic bold 49px Georgia, serif';
  c.fillText('Tenants of the pools', w / 2, 83);
  for (let i = 0; i < 3; i++) {
    const x = 164 + i * 235;
    seal(c, i, x, 151, 36, tones[i]);
    c.fillStyle = '#6f472f';
    c.font = 'bold 28px Georgia, serif';
    c.fillText(pools[i], x, 227);
    c.fillStyle = '#39565d';
    c.font = 'italic 32px Georgia, serif';
    c.fillText(['Too tight', 'Gone missing', 'Too loose'][i], x, 269);
  }
  c.font = 'italic 34px Georgia, serif';
  c.fillStyle = '#284d5b';
  c.fillText('There are hungry beaks all over this place.', w / 2, 347);
  c.fillText('The tenants only move house under cover.', w / 2, 392);
  c.fillText('Please leave the reeds over the channels.', w / 2, 436);
  c.font = 'bold italic 33px Georgia, serif';
  c.fillStyle = '#974728';
  c.fillText('Iris', 683, 514);
}
function tables(a) {
  const g = a.fixed;
  const x = 25.029,
    z = 24.056;
  const log = at(x, H, z, -0.051, g);
  box(log, 0.571, 0.069, 0.381, cedar(0x996339), 0, 0.147, 0);
  for (const s of [-1, 1]) {
    box(log, 0.046, 0.151, 0.354, cedar(0x785430), s * 0.211, 0, 0);
    box(log, 0.016, 0.101, 0.398, brass(), s * 0.288, 0.129, 0);
  }
  box(log, 0.449, 0.029, 0.302, blue(), 0, 0.216, 0);
  laid(log, 0, 0.246, 0, 0.421, 0.283, paint('tenantbook', 790, 548, fieldNotes, 0.381));
  for (let i = 0; i < 7; i++) {
    const q = ring(log, -0.213, 0.23, -0.119 + i * 0.04, 0.026, 0.0031, brass());
    q.rotation.y = 0.032;
  }
  a.block(x, z, 0.57, 0.361, H + 0.245, H);
  shade(g, x, H + 0.001, z, 0.871, 0.649);
  const snap = () =>
    view(
      [x, H + 0.817, z + 0.168],
      [x, H + 0.241, z + 0.048],
      (360 / PI) * atan(max(0.278, 0.329 / camera.aspect) / 0.591),
      true,
    );
  a.book = snap;
  a.action(
    x,
    H + 0.262,
    z,
    'Read the pool register',
    () => {
      a.s.rubbings = true;
      a.save();
      a.say([
        [
          'Iris',
          '“Star Pool, too tight. Sun Pool, too loose. The middle shell rolled into the wash house again.”',
          snap,
        ],
        ['In the margin', '“I’ll let them sort themselves out when I’ve seen to that grating.”', snap],
      ]);
    },
    { radius: 1.093 },
  );
  for (let i = 0; i < 3; i++) {
    const [u, v] = paddle(i);
    const p = at(u, H + 0.015, v, 0, g);
    const side = i === 0 ? -1 : 1;
    cyl(p, 0.112, 0.119, 0.046, brass(), side * 0.147, 0, 0.231, 18);
    const medallion = disc(p, side * 0.147, 0.047, 0.231, 0.107, 0.008, plate(i));
    medallion.rotation.x = -PI / 2;
    if (i === 1) {
      plaque(g, 26.16, H + 0.539, 17.338, 1.093, 0.154, 'MOON POOL', 0, '#83532e');
      for (const s of [-1, 1])
        rod(g, [26.16 + s * 0.447, H + 0.293, 17.326], [26.16 + s * 0.447, H + 0.546, 17.326], 0.019, brass());
    } else {
      const [x, z] = basins[i];
      const lamp = at(x + side * 1.042, H, z - 1.195, -side * 0.374, g);
      for (const s of [-1, 1]) rod(lamp, [s * 0.311, 0, 0], [s * 0.311, 0.467, 0], 0.014, brass());
      box(lamp, 0.831, 0.187, 0.043, cedar(), 0, 0.341, 0);
      for (const side of [-1, 1])
        plaque(lamp, 0, 0.435, 0.025 * side, 0.797, 0.163, pools[i].toUpperCase(), side > 0 ? 0 : PI, tones[i]);
    }
  }
  const rand = dice(337);
  // Beds of mussels, anemones, and a little driftwood worked into one edge.
  for (let j = 0; j < 42; j++) {
    const k = (j * PI) / 21;
    const x = 26.216 + 4.877 * sin(k),
      z = 20.991 + 3.694 * cos(k);
    if (z > 24.226 || z < 17.691 || basins.some(([u, v]) => hypot(u - x, v - z) < 1.31)) continue;
    const b = at(x, H + 0.023, z, rand() * 6.2, g);
    if (j % 4 === 0) {
      for (let i = 0; i < 9; i++) {
        const angle = (i * PI) / 4.5;
        const spike = egg(
          b,
          0.037 * sin(angle),
          0.047,
          0.037 * cos(angle),
          0.017,
          0.074,
          0.016,
          flat(i % 2 ? 0xae6141 : 0xde9a53),
          6,
        );
        spike.rotation.x = 0.378 * cos(angle);
        spike.rotation.z = -0.378 * sin(angle);
      }
      egg(b, 0, 0.048, 0, 0.041, 0.043, 0.041, flat(0x5f3c32), 6);
    } else
      for (let i = 0; i < 8; i++) {
        const x = (rand() - 0.5) * 0.423,
          z = (rand() - 0.5) * 0.243,
          t = rand() * 1.487;
        egg(b, x, 0.011, z, 0.031, 0.029, 0.07, flat(i % 3 === 0 ? 0x383546 : 0x4e5853), 6).rotation.y = t;
        egg(b, x, 0.033, z, 0.012, 0.012, 0.044, flat(0x7e9689), 5).rotation.y = t;
      }
  }
}
function portrait(a, i) {
  const [x, z] = basins[i];
  const [u, v] = footprint(i, 0.647);
  const t = atan2(u - x, v - z);
  const toward = atan2(a.x - x, a.z - z) - t;
  const angle = t + (sin(toward) > 0 ? -0.571 : 0.563);
  const y = H + 0.321;
  return view(
    [x + 0.641 * sin(angle), y, z + 0.641 * cos(angle)],
    [x + 0.064 * sin(t), H + 0.065, z + 0.064 * cos(t)],
    camera.aspect < 0.83 ? 64 : 38,
  );
}
export function watch(a, i) {
  const { s, reef } = a;
  const [x, z] = basins[i];
  const id = tenants[s.crabs].indexOf(i);
  const tooClose = hypot(a.x - x, a.z - z) < 0.526;
  const frame = portrait(a, i);
  const who = pools[i];
  if (id < 0) {
    s.markings |= 1 << i;
    a.save();
    return a.say([
      [
        who,
        i === 1 && !s.loose
          ? 'A trail of pale scratches leads up to the bars under the wash house.'
          : 'A still shell. There’s a bit of weed inside and nobody home.',
        frame,
      ],
    ]);
  }
  if (tooClose || a.p.speed > 0.353)
    return a.say([[who, 'The shell rocks very gently. Something has pulled its feet in.', frame]]);
  reef.focus = i;
  const tenant = id === 0 ? 'white tips on a great crushing claw' : 'a neat little claw with dark tips';
  const text = (s.crabs === 5 ? 'Under the ' : 'Peeping out of the ') + shells[i] + ' shell, ' + tenant + '.';
  if (s.crabs === 5) s.reed |= 1 << i;
  else s.markings |= 1 << i;
  if (s.gilly > 0 && s.gilly < 3 && s.loose && (s.markings & 5) === 5) s.gilly = 2;
  a.save();
  const lines = [[who, text, frame]];
  if (s.crabs === 0)
    lines.push([
      who,
      id === 0
        ? 'The soft end sticks out. The shell is much too small.'
        : 'It takes six little shoves to drag that much shell along.',
      frame,
    ]);
  a.say(lines, () => {
    reef.focus = -1;
  });
}
function grill(a) {
  const x = 26.176,
    z = 16.91;
  const camera = () => view([26.424, H + 0.119, 16.423], [26.131, H + 0.076, 17.118], 29);
  const scene = () => view([27.268, H + 1.148, 19.328], [26.133, H + 0.075, 18.073], 39);
  a.action(
    x,
    H + 0.094,
    z,
    () => {
      if (a.s.loose) return '';
      return a.p.form === 'rat' && a.y < H + 0.066 && Math.abs(a.x - x) < 0.489 && a.z < 17.462
        ? 'Lift the grate'
        : 'Look under the slats';
    },
    () => {
      if (a.p.form === 'rat' && a.y < H + 0.066 && Math.abs(a.x - x) < 0.489 && a.z < 17.462) {
        a.s.loose = true;
        if (a.s.gilly === 1 && (a.s.markings & 5) === 5) a.s.gilly = 2;
        a.save();
        return a.say([['Wash house', 'A cream spiral tumbles back into the pool.', scene]]);
      }
      a.say([
        ['Wash house', 'Somebody’s taken the catch off on the inside. A cream shell is wedged behind it.', camera],
      ]);
    },
    { lip: 0.52, free: true, radius: 1.192, priority: 0.066 },
  );
}
function rearrange(a) {
  const { reef } = a;
  const top = () =>
    view(
      [26.124, H + 7.048, 23.421],
      [26.146, H + 0.051, 20.751],
      (360 / PI) * atan(max(0.534, 0.821 / camera.aspect)),
      true,
    );
  const rise = () => {
    if (a.frame === reef.watch) a.frame = null;
    reef.watch = null;
  };
  const stand = () => {
    reef.watch = top();
    a.frame = reef.watch;
  };
  for (const [i, [x, z]] of basins.entries()) {
    a.action(
      x,
      H + 0.105,
      z,
      () => (!reef.busy ? 'Watch ' + pools[i] : ''),
      () => watch(a, i),
      { radius: 1.131, quiet: true },
    );
    const [u, v] = paddle(i);
    a.action(
      u,
      H + 0.227,
      v,
      () => {
        if (safe(a)) return 'Turn the ' + marks[i] + ' paddle';
        return a.s.crabs === 5 ? '' : 'Test the ' + marks[i] + ' paddle';
      },
      () => {
        if (!safe(a)) {
          if (reef.busy) return stand();
          return a.say([
            [
              pools[i],
              'A reed tunnel turns with the paddle. The keeper’s register is lying open near the sand.',
              top,
            ],
          ]);
        }
        a.s.hoods ^= 1 << i;
        a.save();
        stand();
      },
      { radius: 0.812 },
    );
  }
  const prev = a.peek;
  a.peek = () => (reef.watch ? { label: 'Look away', use: rise } : prev?.());
  a.onExit(rise);
  a.on(() => {
    if (
      reef.watch &&
      (a.p.speed > 0.069 || !a.p.onGround || a.p.busy || a.talking() || hypot(a.x - 26, a.z - 21) > 6.091)
    )
      rise();
  });
}
function safe(a) {
  return a.s.gilly >= 2 && a.s.loose && a.s.crabs < 5 && !a.reef.busy;
}
function gilly(a) {
  const { s } = a;
  if (a.friends.Gilly.key === 'camera')
    return a.say([
      [
        'Gilly',
        'I saw the rock pools from here. Down to the west, just this side of the red and white lighthouse.',
      ],
    ]);
  if (!s.gilly)
    return a.say(
      [
        ['Gilly', 'Easy. Count the scarves. How many rats are you going to get?'],
        ['You', 'Three.'],
        [
          'Gilly',
          'Try it on these. I came over here with Kite early this morning. We saw a striped shell, a blue shell and a cream shell and he wrote down “three hermit crabs”.',
        ],
        ['Gilly', 'I don’t think he ought to have.'],
      ],
      () =>
        a.ask(
          'Gilly',
          'How many tenants do you think we’ve got?',
          [
            ['one', 'One, travelling very fast.'],
            ['two', 'Two, taking turns.'],
            ['three', 'Three, keeping to themselves.'],
          ],
          (id) => {
            s.forecast = id;
            s.gilly = (s.markings & 5) === 5 && s.loose ? 2 : 1;
            a.save();
            a.say([
              [
                'Gilly',
                'We’ll come back and tell him. I can draw you a shell in a second, but if I get too close there’s nothing to draw inside.',
              ],
              ['You', 'I like that trick.'],
            ]);
          },
        ),
    );
  if (s.gilly === 1)
    return a.say([
      [
        'Gilly',
        s.loose
          ? 'I’m keeping a drawing of both claws. Put yours beside mine when you’ve seen the tenants.'
          : 'Iris has been writing about them in that little book. She says she’ll come back and see to the grating.',
      ],
    ]);
  if (s.crabs < 5)
    return a.say([
      [
        'Gilly',
        s.crabs
          ? 'You can see why they take a good look at a place while it’s empty. I hate moving.'
          : 'Did you see that poor little scrap trying to carry the big blue house?',
      ],
      ['Gilly', 'Iris keeps the paths shaded in pairs. We could do that and then just leave them to it.'],
    ]);
  if (s.gilly < 3) {
    s.gilly = 3;
    a.save();
    return a.say([
      ['Gilly', 'Look. They’ve settled down. You could walk past now and think nothing had happened.'],
      ['Gilly', 'Get me another look at the claws under the striped shell and the blue one.'],
    ]);
  }
  if (s.gilly === 3 && (s.reed & 5) !== 5)
    return a.say([
      [
        'Gilly',
        'The way it was, white ends in the stripes and dark ends in the blue. Have you seen what it’s like now?',
      ],
    ]);
  if (s.gilly === 3)
    return a.say(
      [
        [
          'Gilly',
          'The big fellow has the blue one. The little fellow has the stripes. And there was a fellow in the cream shell for at least half a minute.',
        ],
        ['You', 'Somebody you recognise?'],
      ],
      () =>
        a.ask(
          'Gilly',
          'Who spent that little bit of time in the middle house?',
          [
            ['white', 'The big one with the white tips.'],
            ['dark', 'The little one with the dark tips.'],
            ['third', 'A third hermit.'],
          ],
          (id) => {
            const first = s.first === 2 ? 'dark' : 'white';
            const name = first === 'white' ? 'white tips' : 'dark tips';
            s.gilly = 4;
            if (id === first) s.talks |= 4;
            a.save();
            a.say([
              [
                'Gilly',
                id === first
                  ? 'I got that too. There’s your tenant in both drawings.'
                  : 'Here’s my drawing of the middle one. See the ' + name + '? He had to move twice.',
              ],
              [
                'Gilly',
                s.forecast === 'two'
                  ? 'You did say two. I remember because I wanted to say two before you did.'
                  : 'So we’ve seen two. Kite counted three and I was going to get him to rub out one.',
              ],
              ['You', 'You still could.'],
              ['Gilly', 'Better make him leave room for another one. We haven’t been watching all day.'],
              [
                'Gilly',
                'If we’re going to count Iris, we want to look at her ears. The left one has a piece out of it.',
              ],
              ['You', 'Was this the game you used to play with Minnow?'],
              [
                'Gilly',
                'At first. Then I grew out of the hole and I spent quite a long time waiting on the wrong side of the wall.',
              ],
              ['Gilly', 'When I was well enough to walk round, I found out she was still playing.'],
            ]);
          },
        ),
    );
  a.say([
    ['Gilly', 'There’s room for another family in that pool now. I’d like to come back and see who moves in.'],
  ]);
}
export function tideBook(a) {
  tables(a);
  grill(a);
  rearrange(a);
  a.child.Gilly = () => gilly(a);
}

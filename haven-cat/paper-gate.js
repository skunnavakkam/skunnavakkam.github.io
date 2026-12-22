import { door, tau } from './paper-plan.js';
import { cream, gold, milk, wine, ochre, straw, pine, ink, brick, holder, typeset } from './paper-cut.js';
import { coach } from './paper-car.js';
const { PI, sin } = Math;
function broadside(g, w, h) {
  const sky = g.createLinearGradient(0, 14, 0, h);
  sky.addColorStop(0, '#122e46');
  sky.addColorStop(0.62, '#3a6e76');
  sky.addColorStop(1, '#eaa757');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#fcd299';
  g.lineWidth = 3.3;
  g.strokeRect(9, 9, w - 18, h - 18);
  g.lineWidth = 1;
  g.strokeRect(16, 16, w - 32, h - 32);
  const disc = (x, y, r, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.fill();
  };
  for (let i = 0; i < 143; i++)
    disc(((i * 643.469) % (w - 42)) + 21, ((i * 76.48) % (h - 40)) + 20, 0.653 + (i % 3) * 0.33, '#ffddae');
  disc(483, 126, 64, '#ffdd83');
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.moveTo(17, h - 16);
    for (let x = 17; x < w - 16; x += 3) {
      const k = 213 + i * 32 + 20 * sin(0.021 * x + i) + 8 * sin(0.042 * x + 4 * i);
      g.lineTo(x, k);
    }
    g.lineTo(w - 17, h - 17);
    g.fillStyle = ['#326858', '#264456', '#143541'][i];
    g.fill();
  }
  for (let i = 0; i < 27; i++) {
    const x = 19 + i * 22,
      y = 252 + sin(i * 4) * 23;
    g.fillStyle = i % 2 ? '#172838' : '#263745';
    g.fillRect(x, y, 24, h - y - 17);
    g.fillStyle = '#ffae5b';
    for (let k = 0; k <= 3; k++) if ((k + i) % 3) g.fillRect(x + 4 + (k % 2) * 10, y + 10 + (k >> 1) * 12, 4, 7);
  }
  // Campanile in two passes of ink.
  g.fillStyle = '#152c40';
  g.fillRect(478, 123, 47, 197);
  g.beginPath();
  g.moveTo(475, 123);
  g.lineTo(502, 49);
  g.lineTo(528, 123);
  g.closePath();
  g.fill();
  g.fillStyle = '#285461';
  g.fillRect(478, 123, 23, 197);
  g.fillStyle = '#ffc767';
  g.fillRect(472, 122, 58, 4);
  g.fillRect(471, 169, 61, 4);
  for (let i = 0; i < 6; i++) g.fillRect(479 + 8 * i, 132, 5, 33);
  disc(500, 194, 12, '#ffd582');
  disc(500, 194, 2, '#804633');
  disc(502, 47, 3, '#ffdf99');
  typeset(g, 'B E R K E L E Y', 219, 79, 304, 27, cream);
  typeset(g, 'Night Fair', 222, 146, 374, 76, milk, 'bold serif');
  typeset(g, '✦   ALL ABOARD   ✦', 218, 204, 244, 22, gold);
}
function ticket(b, x, y, z, angle, punched = true) {
  const g = b.turn(x, y, z, 0, 0, angle);
  g.block(0, 0, 0, 0.179, 0.078, 0.004, cream);
  g.label(0, 0.039, 0.003, 0.171, 0.071, 'ONE RIDE', wine, cream, 'bold serif');
  if (punched) for (let i = -1; i < 2; i++) g.disc(0.084, 0.039 + i * 0.022, 0.004, 0.006, ink, 5);
}
export function invitation(ctx, shop) {
  const banner = holder(ctx.group, door[0], 0.065, -20.77);
  const card = shop.cut();
  card.block(0, 0, 0, 1.243, 0.728, 0.026, 0xd9af7d);
  card.stamp(0, 0.379, 0.016, 1.199, 0.655, 'fair', 640, 350, broadside);
  card.card(0, 0, 0.075, 1.267, 0.079, 0.161, straw);
  card.block(0, 0.054, 0.142, 1.278, 0.031, 0.019, wine);
  card.block(0, 0.075, 0.126, 1.278, 0.012, 0.017, ochre);
  for (const s of [-1, 1]) {
    card.strut([0.549 * s, 0.685, 0.018], [s * 0.113, 0.813, 0.018], 0.003, straw, 4);
    card.disc(0.549 * s, 0.685, 0.023, 0.019, gold, 8);
  }
  ticket(card, 0.445, 0.14, 0.073, -0.276);
  ticket(card, 0.465, 0.151, 0.079, 0.176);
  card.bake(banner, 'A pop-up on the lecture room wall');
  const car = shop.cut();
  coach(car.turn(0, 0, 0, PI / 2, 0, 0, 0.17));
  const shuttle = car.bake(banner, 'Orange tram');
  shuttle.position.set(-0.09, 0.082, 0.099);
  const glow = shop.glow(banner, gold, 0.388, 0.32);
  glow.position.set(-0.09, 0.166, 0.169);
  glow.visible = false;
  return {
    update(t) {
      glow.visible = false;
      banner.visible = ctx.P.pos.x < 0;
      if (Math.abs(ctx.P.pos.x - door[0]) < 5) shuttle.position.x = -0.099 + 0.196 * sin(0.821 * t);
    },
    highlight(t) {
      glow.position.x = shuttle.position.x;
      glow.material.opacity = 0.187 + 0.041 * sin(2.66 * t);
      glow.visible = true;
    },
  };
}
// A giant bookend and its projecting clock mark the edge of the model.
// The return ticket is never taken away, even in the middle of an experiment.
export const returnDesk = [-1.054, 20.63, 0.615];
export function booth(a, leave) {
  a.goHome = leave;
  const b = a.plate;
  const g = b.turn(-0.546, 0, 20.63, -PI / 2);
  g.shadow(0, 0.007, 0, 2.79, 2.56);
  g.card(0, 0.009, 0, 1.546, 0.136, 1.197, 0xb76840);
  g.block(0, 0.145, -0.107, 1.327, 0.346, 0.81, brick);
  g.block(0, 0.49, 0, 1.407, 0.079, 1.131, ochre);
  g.block(0, 0.568, -0.445, 1.327, 0.886, 0.063, pine);
  g.stamp(0, 1, -0.4, 1.21, 0.719, 'fair', 640, 350, broadside);
  for (const s of [-1, 1]) {
    g.block(s * 0.623, 0.568, 0.36, 0.071, 0.942, 0.071, wine);
    g.block(s * 0.623, 0.616, 0.36, 0.078, 0.124, 0.078, gold);
    g.block(s * 0.623, 1.327, 0.36, 0.078, 0.108, 0.078, cream);
  }
  g.card(0, 1.427, 0, 1.499, 0.097, 1.132, brick);
  g.label(0, 1.414, 0.573, 1.467, 0.296, 'LIGHTHAVEN', gold, wine, 'bold serif');
  for (let i = -4; i <= 4; i++) {
    const c = i % 2 ? milk : 0xee7551;
    g.turn(i * 0.169, 1.575, 0.01, 0, 0.146).block(0, 0, 0, 0.168, 0.068, 1.343, c);
    g.disc(i * 0.169, 1.505, 0.687, 0.084, c, 7);
  }
  g.block(0, 0.566, 0.16, 0.619, 0.012, 0.196, cream);
  g.label(0, 0.321, 0.301, 0.982, 0.286, 'RETURN', gold, wine);
  const ends = [];
  for (const final of [false, true]) {
    const tickets = a.cut(),
      stub = tickets.turn(-0.546, 0, 20.63, -PI / 2);
    ticket(stub, -0.223, 0.575, 0.286, -0.186, !final);
    ticket(stub, 0.209, 0.575, 0.284, 0.177, !final);
    if (final) ticket(stub, -0.005, 0.591, 0.317, -0.045, false);
    ends.push(tickets.bake(a.group, 'Return tickets'));
  }
  a.animate(() => {
    const given = a.story?.is('return') || a.story?.is('done');
    ends[0].visible = !given;
    ends[1].visible = given;
  });
  g.light(0, 0.01, 1.074, 2.31, 1.838);
  a.block(-0.546, 20.63, 1.001, 1.408, 0.569);
  a.block(-0.103, 20.63, 0.065, 1.324, 1.44);
  a.block(-0.546, 20.63, 1.248, 1.488, 1.649, 1.381);
  for (const s of [-1, 1]) a.block(-0.906, 20.63 + 0.623 * s, 0.071, 0.071, 1.454);
  a.lamp(-1.17, 1.25, 20.63, 1.694, 2.426, 0xffd387);
  a.point(
    returnDesk,
    'Return to Lighthaven',
    () =>
      a.ctx.ask(
        'Return ticket',
        'Step out of the fair? Your place here will keep.',
        [
          ['yes', 'Back to the lecture hall'],
          ['stay', 'Stay in Berkeley'],
        ],
        (k) => {
          if (k === 'yes') leave();
        },
      ),
    { radius: 1.08 },
  );
}

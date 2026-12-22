import {
  at,
  T,
  canvasTex,
  flat,
  box,
  hoop,
  cyl,
  arc,
  rod,
  brass,
  old,
  steel,
  egg,
  shade,
  dark,
  bulb,
  halo,
  weld,
  plaque,
  signal,
  jade,
  plate,
  painted,
  above,
} from './observatory-art.js';
import { dialog } from './hud.js';
import { credits, ids } from './observatory-book.js';
import { stars } from './observatory-motion.js';
import { ferryPaint } from './observatory-sky.js';
import { hearing } from './observatory-mechanics.js';
const { sin } = Math;
function ferry(parent, scale = 1) {
  const g = at(0, 0, 0, 0, parent);
  g.scale.setScalar(scale);
  box(g, 0.223, 0.043, 0.074, steel(), 0, 0.007, 0);
  box(g, 0.235, 0.009, 0.083, brass(), 0, 0.036, 0);
  box(g, 0.132, 0.038, 0.068, old(), 0, 0.048, 0);
  for (let i = -2; i <= 2; i++) box(g, 0.012, 0.017, 0.074, bulb(), i * 0.027, 0.06, 0);
  for (const side of [-1, 1]) cyl(g, 0.009, 0.011, 0.028, signal(), side * 0.029, 0.081, 0, 8);
  rod(g, [0, 0.083, 0], [0, 0.176, 0], 0.004, brass());
  egg(g, 0, 0.172, 0, 0.014, 0.014, 0.014, bulb());
  halo(g, 0, 0.17, 0, 0.139, 0xffbe64, 0.531);
  return weld(g);
}
function bank(a) {
  const parent = at(-14.421, 0.104, 10.642, 0, a.live);
  const bridge = at(0, 0, 0, 0, parent);
  for (const x of [-1.937, 1.937]) {
    cyl(bridge, 0.17, 0.215, 0.263, steel(), x, 0, 0, 12);
    cyl(bridge, 0.184, 0.183, 0.047, brass(), x, 0.248, 0, 12);
    hoop(bridge, x, 0.382, 0, 0.087, 0.015, old());
  }
  for (const z of [-0.072, 0.072]) rod(bridge, [-1.947, 0.371, z], [1.951, 0.371, z], 0.009, brass());
  weld(bridge);
  const pilot = ferry(parent, 1.842);
  a.animate((dt, t) => {
    parent.visible = a.s.step >= ids.morning && a.s.inherit === 'terrace';
    if (parent.visible) pilot.position.set(1.492 * Math.sin(0.432 * t), 0.362, 0);
  });
}
function trunk(a) {
  const parent = at(2.801, 0.429, 11.817, 0, a.live),
    lid = at(0, 0, -0.231, 0, parent);
  box(lid, 0.625, 0.426, 0.042, old(), 0, 0, 0);
  const m = painted('little-boat', 384, 224, ferryPaint);
  plate(lid, 0, 0.216, 0.025, 0.536, 0.333, m);
  a.props.rig.mount('travelling', parent, 0.553, 0.351, 0, 0.216, -0.201);
  for (const x of [-0.232, 0.232]) rod(lid, [x, 0.209, 0], [x, 0, 0.285], 0.007, brass());
  rod(lid, [-0.253, 0.031, 0.316], [0.253, 0.031, 0.316], 0.006, brass());
  weld(lid);
  const pilot = ferry(parent, 0.733);
  a.animate((dt, t) => {
    parent.visible = a.s.step >= ids.morning && a.s.inherit === 'travelling';
    if (parent.visible) pilot.position.set(0.154 * Math.sin(t * 0.652), 0.031, 0.089);
  });
}
function paper(a) {
  const parent = at(2.537, 0.643, -9.629, 0, a.live);
  const card = at(0, 0, 0, 0, parent);
  const shutter = at(2.574, 0.747, -9.903, 0, a.live);
  shutter.rotation.x = -0.268;
  a.props.rig.mount('museum', shutter, 1.054, 0.568, 0, 0.318, 0.074);
  plaque(card, 'PUPILS', 0, 0.166, 0.335, 0.61, 0.182);
  for (let j = 0; j < 4; j++) {
    box(card, 0.096, 0.055, 0.173, j % 2 ? jade() : brass(), (j - 1.5) * 0.139, 0, 0.151);
  }
  shade(card, 0, 0, 0, 0.85, 0.571);
  weld(card);
  a.animate(() => {
    parent.visible = a.s.step >= ids.morning && a.s.inherit === 'museum';
  });
}
function audience(a) {
  const house = at(0, 0, 0, 0, a.live);
  for (const n of [-1, 1])
    for (const k of [0, 1, 2]) {
      const x = n * (1.403 + k * 1.08);
      if (n > 0 && k === 1) continue;
      const z = 4.862;
      const g = at(x, 0.451, z, 0, house);
      egg(g, 0, 0.069, 0, 0.079, 0.089, 0.076, old(), 10);
      egg(g, 0, 0.153, -0.032, 0.074, 0.056, 0.063, dark(), 10);
      for (const s of [-1, 1]) egg(g, s * 0.056, 0.183, -0.023, 0.029, 0.033, 0.014, old(), 8);
      const brim = cyl(g, 0.126, 0.123, 0.012, k === 1 ? brass() : steel(), 0, 0.206, -0.052, 16);
      brim.rotation.x = -0.091;
      cyl(g, 0.067, 0.081, 0.046, k === 1 ? brass() : steel(), 0, 0.219, -0.045, 15);
      arc(
        g,
        [
          [0, 0.038, 0],
          [0.121, 0.016, 0.058],
          [0.218, 0.012, 0.031],
        ],
        0.007,
        old(),
        12,
      );
    }
  weld(house);
  a.animate(() => {
    house.visible = a.s.step === ids.finale;
  });
}
export function tomorrow(a) {
  bank(a);
  trunk(a);
  paper(a);
  audience(a);
  thirdTicket(a);
  dedication(a);
  const display = at(-14.545, 0, -12.947, 0, a.live);
  const tickets = [];
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.642;
    const piece = at(x, 0.501, 0, 0, display);
    rod(display, [x, 0.101, -0.039], [x, 1.052, -0.039], 0.008, brass());
    egg(display, x, 1.022, -0.039, 0.023, 0.023, 0.023, signal());
    for (let n = 0; n < 8; n++)
      box(display, 0.042, 0.008, 0.011, n < 2 || n > 4 ? old() : jade(), x + 0.018, 0.272 + n * 0.089, -0.039);
    box(piece, 0.176, 0.108, 0.013, brass(), 0, -0.032, 0);
    box(piece, 0.021, 0.063, 0.046, dark(), 0, -0.012, -0.02);
    for (const side of [-1, 1]) box(piece, 0.014, 0.111, 0.014, dark(), side * 0.061, -0.033, 0);
    tickets.push(weld(piece));
  }
  a.animate((dt, t) => {
    display.visible = a.s.step === ids.roomful;
    if (!display.visible) return;
    const { raw } = hearing(a.s.turns);
    for (const [i, o] of tickets.entries()) {
      o.position.y = 0.183 + Math.max(0, raw[i]) * 0.089 * (0.878 + 0.121 * sin(t * 2.231 + i));
      o.rotation.z = 0.064 * sin(t * 2.536 + i) + 0.035 * raw[i];
    }
  });
}

// The last spectator returns the spare ticket. Nothing blocks the player
// from turning the page while it slides across the carpet.
function thirdTicket(a) {
  const ticket = at(2.524, 0.006, 4.871, -0.172, a.live);
  const face = painted(
    'third ticket',
    384,
    192,
    (c, w, h) => {
      c.fillStyle = '#ffebbe';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#ae472e';
      c.fillRect(0, 0, 103, h);
      c.strokeStyle = '#ae472e';
      c.lineWidth = 6;
      c.strokeRect(111, 10, 262, 172);
      c.fillStyle = '#ffebbe';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = 'bold 107px Alegreya,Georgia,serif';
      c.fillText('C', 51, 95, 87);
      c.fillStyle = '#233243';
      c.font = 'bold 56px Alegreya,Georgia,serif';
      c.fillText('SEA GATE', 243, 65, 231);
      c.font = 'bold 35px Nunito,sans-serif';
      c.fillText('ADMIT  ONE', 243, 130, 231);
    },
    0.407,
  );
  shade(ticket, 0, -0.007, 0, 0.239, 0.122);
  box(ticket, 0.145, 0.003, 0.073, old(), 0, 0.001, 0);
  above(ticket, 0, 0.0046, 0, 0.146, 0.074, face, Math.PI);
  weld(ticket);
  const pilot = at(0, 0, 0, 0, a.live);
  cyl(pilot, 0.012, 0.016, 0.011, old(), 0, 0, 0, 12);
  const glow = bulb(),
    cold = flat(0xffbf64, { metalness: 0.26, roughness: 0.37 });
  const globe = egg(pilot, 0, 0.024, 0, 0.023, 0.021, 0.023, glow, 16);
  const light = halo(pilot, 0, 0.027, 0, 0.194, 0xffce81, 0.614);
  const reach = new T.Vector3();
  const cup = at(2.212, 0.004, 4.333, 0, a.live);
  shade(cup, 0, 0, 0, 0.155, 0.124);
  cyl(cup, 0.038, 0.022, 0.043, steel(), 0, 0, 0, 18);
  hoop(cup, 0, 0.005, 0, 0.024, 0.0045, brass(), true, 18);
  hoop(cup, 0, 0.042, 0, 0.038, 0.004, brass(), true, 21);
  cyl(cup, 0.033, 0.033, 0.002, dark(), 0, 0.043, 0, 18);
  hoop(cup, 0.042, 0.024, 0, 0.014, 0.004, brass());
  weld(cup);
  const ease = (k) => Math.min(1, k) * (2 - Math.min(1, k));
  a.animate(() => {
    if (a.props.coda && !dialog.open) delete a.props.coda;
    const show = a.props.coda;
    ticket.visible = cup.visible = pilot.visible = !!show;
    if (!show) return;
    const k = ease((a.time - show.at) / 0.821);
    ticket.position.z = 4.981 - 0.588 * k;
    ticket.rotation.y = 0.099 - 0.49 * k;
    if (dialog.index >= show.giveAt && show.give == null) {
      show.give = a.time;
      a.score.instrument(3, 1.647, 0.453, 0.137, 0.149);
    }
    const time = show.give == null ? 0 : a.time - show.give;
    // Lift the pilot clear of the contacts before the cup moves.
    // Once it is out of the socket it follows Oona's near paw.
    const m = ease(time / 0.516);
    pilot.position.set(2.274, 0.04, 4.357);
    if (m > 0) {
      a.people.Oona.grip.localToWorld(reach.set(-0.011, -0.038, 0.049));
      a.live.worldToLocal(reach);
      pilot.position.lerp(reach, m);
      pilot.position.y += 0.039 * sin(m * Math.PI);
    }
    globe.material = m < 0.523 ? glow : cold;
    light.material.opacity = 0.614 * (1 - m);
    const j = ease(Math.max(0, time - 0.24) / 0.779);
    cup.position.set(2.274 + 0.156 * j, 0.004 + 0.079 * sin(j * Math.PI), 4.357 + 0.373 * j);
    cup.rotation.z = 0.128 * sin(j * Math.PI);
  });
  a.rest.push(() => {
    delete a.props.coda;
  });
}

// Brindle lays out three actual strips of brass. The selected strip
// leaves its gap in the velvet and carries this player's cut to the door.
function dedication(a) {
  const tray = at(5.782, 0.633, 9.115, 0, a.fixed);
  box(tray, 1.209, 0.012, 0.485, brass(), 0, 0, 0);
  box(tray, 1.197, 0.013, 0.47, dark(), 0, 0.005, 0);
  const cards = [];
  for (const [i, [id, label]] of Object.entries(credits).entries()) {
    const crown = at(0, 0, 0, 0, a.live);
    const face = painted(
      'bill ' + id,
      896,
      92,
      (c, w, h) => {
        const hue = c.createLinearGradient(0, 0, w, h);
        for (const [t, col] of [
          [0, '#d29948'],
          [0.32, '#ffe8aa'],
          [0.69, '#eeb35f'],
          [0.89, '#f7d591'],
          [1, '#e0a354'],
        ])
          hue.addColorStop(t, col);
        c.fillStyle = hue;
        c.fillRect(0, 0, w, h);
        c.lineWidth = 2;
        c.strokeStyle = '#844929';
        c.strokeRect(7, 6, w - 14, h - 12);
        for (const x of [38, w - 38]) {
          c.beginPath();
          c.arc(x, h / 2, 8, 0, Math.PI * 2);
          c.stroke();
          c.beginPath();
          c.moveTo(x - 5, h / 2 + 5);
          c.lineTo(x + 5, h / 2 - 5);
          c.stroke();
        }
        c.fillStyle = '#302436';
        c.font = 'bold 53px Alegreya,Georgia,serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(label, w / 2 + 33, h / 2, 657);
        c.lineWidth = 3;
        c.beginPath();
        c.arc(116, h / 2, 28, 0, Math.PI * 2);
        c.stroke();
      },
      0.419,
    );
    box(crown, 1.084, 0.118, 0.013, old(), 0, -0.059, -0.013);
    plate(crown, 0, 0, 0.001, 1.081, 0.115, face);
    weld(crown);
    cards.push({ id, i, crown });
  }
  // Reuse one small punch stamp on a change of file. Caching a new
  // texture for every possible drawing would grow with each rehearsal.
  const stamp = canvasTex(128, 128, () => {});
  const m = new T.MeshBasicMaterial({ map: stamp, transparent: true, depthWrite: false });
  const medallion = plate(a.live, -0.401, 0, 0.002, 0.064, 0.064, m);
  medallion.visible = false;
  let oldCut, oldStep, oldTitle;
  function stampMark(path) {
    const paper = stamp.image.getContext('2d');
    paper.clearRect(0, 0, 128, 128);
    const points = path.map((i) => [64 + 7.83 * stars[i][0], 64 - 7.83 * stars[i][1]]);
    paper.strokeStyle = paper.fillStyle = '#3e2631';
    paper.lineWidth = 4;
    paper.lineJoin = 'round';
    paper.beginPath();
    for (const pos of points) paper.lineTo(...pos);
    paper.stroke();
    for (const [x, y] of points) {
      paper.beginPath();
      paper.arc(x, y, 5, 0, Math.PI * 2);
      paper.fill();
    }
    stamp.needsUpdate = true;
  }
  a.animate(() => {
    const { step, credit, drawing } = a.s;
    if (step === oldStep && credit === oldTitle && (step < ids.finale || oldCut === drawing)) return;
    oldStep = step;
    oldTitle = credit;
    if (step >= ids.finale && oldCut !== drawing) {
      oldCut = drawing;
      stampMark(drawing);
    }
    for (const { id, i, crown } of cards) {
      crown.visible = step >= ids.credit;
      if (!crown.visible) continue;
      if (credit === id && step >= ids.finale) {
        if (medallion.parent !== crown) crown.add(medallion);
        medallion.visible = true;
        crown.position.set(0, 2.242, 8.036);
        crown.rotation.set(0, 0, 0);
      } else {
        if (medallion.parent === crown) medallion.visible = false;
        crown.position.set(5.782 + (i === 1 ? 0.016 : -0.012), 0.666, 9.115 + 0.148 * (i - 1));
        crown.rotation.set(-Math.PI / 2, 0, [0.0123, -0.012, -0.006][i]);
      }
    }
  });
  a.props.doorView = () => {
    a.photo([0.312, 9.545, 1.859], [0, 7.968, 2.196], 45, 58);
    a.shot.observer = true;
  };
}

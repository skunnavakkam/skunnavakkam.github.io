import { detail } from './annex-closeup.js';
import {
  T,
  at,
  box,
  cyl,
  rod,
  face,
  mat,
  brass,
  copper,
  iron,
  oak,
  trim,
  ring,
  disc,
  wheel,
  tube,
  post,
  textPlate,
  contact,
  vase,
  lantern,
  character,
  scroll,
  sideTable,
  easel,
} from './annex-art.js';
import { sfx, canvasTex } from './engine.js';
import { lever } from './annex-rooms.js';
import { pool, quay, coping } from './annex-water.js';
import { platform, load } from './annex-transport.js';
import { lead, displacement } from './annex-printlogic.js';
import { operator } from './annex-helpers.js';
const { PI, abs, sin, cos, hypot } = Math;
const { clamp, damp, lerp, smoothstep } = T.MathUtils;
const neutral = 1.043;
const plates = 2.155;
const roof = 3.744;

function buildGauge(r) {
  const g = at(0, 0, 2.776, PI, r.fixed);
  for (const end of [-1, 1]) {
    post(g, 2.258 * end, 0, 0, 3.774, 0.21, iron());
    post(g, 2.258 * end, 0, 1.409, 0.658, 0.284, brass());
    wheel(g, 2.257 * end, 2.647, 0.238, 0.367, brass());
    r.block(end * 2.258, 2.776, 0.372, 0.349, 3.757);
  }
  box(g, 4.438, 1.154, 0.216, trim(), 0, 1.682, 0);
  for (const h of [1.671, 2.826]) box(g, 4.569, 0.089, 0.224, brass(), 0, h, 0);
  const screen = canvasTex(832, 208, () => {});
  const paint = new T.MeshBasicMaterial({ map: screen });
  face(g, 0, 2.269, 0.117, 4.198, 1.016, paint);
  const c = screen.image.getContext('2d');
  let oldBooks, oldChest;
  return (books, chest) => {
    if (books === oldBooks && chest === oldChest) return;
    oldBooks = books;
    oldChest = chest;
    c.fillStyle = '#132e32';
    c.fillRect(0, 0, 832, 208);
    c.strokeStyle = '#c79560';
    c.lineWidth = 4;
    c.strokeRect(7, 7, 818, 194);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const word = (x, str, y, size, tone = '#fff1ca') => {
      c.font = 'bold ' + size + 'px Alegreya,Georgia,serif';
      c.fillStyle = tone;
      c.fillText(str, x, y);
    };
    word(186, 'Chest', 59, 52);
    word(646, 'Books', 59, 52);
    word(186, chest, 135, 78, '#ffc177');
    word(646, books, 135, 78, '#ffc177');
    word(
      416,
      chest === books ? '=' : chest > books ? '›' : '‹',
      114,
      114,
      chest === books ? '#93ecda' : '#ffad71',
    );
    screen.needsUpdate = true;
  };
}
function swingWeights(r, gauge, mass) {
  const g = r.fixed;
  const rail = [];
  for (const [i, kg] of lead.entries()) {
    const z = 1.621 + 0.3 * i;
    tube(g, [-3.433, 1.51, z], [3.433, 1.51, z], 0.05, brass());
    for (const side of [-1, 1]) {
      const x = 3.515 * side;
      post(g, x, z, 0, 1.585, 0.126, iron());
      r.block(x, z, 0.177, 0.166, 1.566);
    }
    const a = at(0, 1.51, z, 0, r.live);
    cyl(a, 0.166, 0.209, 0.256, iron(), 0, -0.444, 0, 8);
    rod(a, [0, -0.221, 0], [0, 0.063, 0], 0.037, brass());
    textPlate(a, 0, -0.304, -0.198, String(kg), 0.187, 0.16, PI, 'paper');
    rail.push(a);
    const side = ['centre', 'books', 'chest'];
    const label = () => kg + ' · ' + side[r.s.ballast[i]] + ' to ' + side[(r.s.ballast[i] + 1) % 3];
    lever(
      r,
      [-1.968, -0.497, 1.864][i],
      -4.221,
      label,
      () => r.s.ballast[i] !== 0,
      () => {
        r.s.ballast[i] = (r.s.ballast[i] + 1) % 3;
        const { books, chest } = mass();
        r.toast('Books ' + books + '   ·   Chest ' + chest, kg + ' on the ' + side[r.s.ballast[i]] + '.');
        r.save();
      },
      { name: String(kg), yaw: PI, condition: () => !r.s.saved },
    );
  }
  r.animate((dt, t, reset) => {
    const { books, chest } = mass();
    gauge(books, chest);
    for (let i = 0; i < lead.length; i++) {
      const x = [0, -2.981, 2.981][r.s.ballast[i]];
      rail[i].position.x = reset ? x : damp(rail[i].position.x, x, 4.551, dt);
    }
  });
}
function caseOfType(g) {
  const wood = mat('oak', 0x66352a);
  const chest = at(0, 0, 0.537, 0, g);
  box(chest, 1.396, 0.469, 0.804, wood, 0, 0.004, 0);
  box(chest, 1.438, 0.083, 0.866, oak(), 0, 0.426, 0);
  for (const x of [-0.597, 0.597]) box(chest, 0.106, 0.519, 0.869, brass(), x, 0.009, 0);
  box(chest, 0.161, 0.216, 0.039, brass(), 0, 0.274, -0.412);
  disc(chest, 0, 0.339, -0.463, 0.058, 0.049, iron());
  textPlate(chest, 0, 0.142, -0.418, 'Type · 5', 0.727, 0.165, PI);
  contact(chest, 0, 0, 0, 1.964, 1.287);
  ring(g, 0, 0.016, -0.519, 0.372, 0.018, brass(), true);
}

function bookCrate(r, a) {
  const g = at(0, 0, 0.541, 0, a);
  for (const side of [-1, 1]) {
    box(g, 1.481, 0.523, 0.07, oak(), 0, 0.013, side * 0.399);
    box(g, 0.069, 0.521, 0.847, oak(), side * 0.712, 0.016, 0);
    for (const x of [-0.61, 0.61]) box(g, 0.097, 0.521, 0.913, brass(), x, 0.021, 0);
  }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const x = (i - 1.5) * 0.337;
      scroll(g, x, 0.09 + 0.268 * j, 0, 0.143, 0.713, j % 2 ? 0xd89262 : 0xf6cb8b);
    }
  textPlate(g, 0, 0.297, -0.441, 'Atlas · 7', 0.777, 0.193, PI);
  contact(g, 0, 0, 0, 2.147, 1.441);
  const strap = at(0, 0, 0.541, 0, a);
  for (const x of [-0.443, 0.443]) {
    box(strap, 0.119, 1.067, 0.956, mat('linen', 0xb64532), x, 0.021, 0);
    rod(strap, [x, 1.081, 0], [0, 1.476, 0], 0.044, brass());
  }
  ring(strap, 0, 1.512, 0, 0.089, 0.015, brass());
  const latch = at(0, 0, 0, 0, a);
  for (const x of [-0.433, 0.433]) post(latch, x, -0.381, 0.001, 0.368, 0.065, iron());
  box(latch, 0.989, 0.081, 0.599, mat('oak', 0x61402b), 0, 0.176, -0.302);
  ring(latch, 0, 0.071, -0.639, 0.077, 0.019, brass());
  ring(a, 0, 0.01, -0.562, 0.367, 0.021, brass(), true);
  const cable = at(-plates, roof, 0.541, 0, r.live);
  rod(cable, [0, -1, 0], [0, 0, 0], 0.024, brass());
  r.animate((dt, t, reset) => {
    const lift = r.s.saved ? 0.746 : 0;
    latch.visible = !r.s.sling;
    strap.visible = r.s.sling;
    g.position.y = strap.position.y = reset ? lift : damp(g.position.y, lift, 3.2, dt);
    cable.visible = r.s.binding;
    cable.scale.y = roof - a.position.y - (r.s.sling ? 1.588 + g.position.y : 1.73);
    if (cable.scale.y < 0.011) cable.visible = false;
  });
}
function crossing(r) {
  // Hold a view across the full line as Fen runs or swims to the quay.
  r.area.viewpoint = detail(r, [5.341, 2.483, -2.769], [2.618, 0.581, -2.562], 6.928, 4.141);
}
function lineRescue(r) {
  if (!r.s.ferry || r.s.safe || r.s.sling) return;
  r.ask(
    'Fen',
    'I can take the line now. The paper will go in. What do you think?',
    [
      ['swim', 'Come ashore now.', 'We can make fresh pages from the glass copies.'],
      ['stay', 'Let me try the sling.', 'Fen can hold the table a little longer.'],
    ],
    (answer) => {
      if (answer !== 'swim') return;
      crossing(r);
      r.s.wet = true;
      r.mark('safe', [
        ['Fen', 'When I say three.'],
        ['Fen', 'One.'],
        ['A splash', 'The line jerks tight between your paws.'],
        ['You', 'I thought you said three.'],
        ['Fen', 'I decided I was ready.'],
        ['Fen', 'Would you mind if we went back for the paper? The water’s already got into it.'],
      ]);
    },
  );
}
function sayHello(r, who) {
  if (r.s.safe) {
    if (!r.s.reunion) {
      r.mark('reunion', [
        [
          who(),
          who() === 'Brine'
            ? 'I had things ready to say. I can’t remember any of them.'
            : 'I ought to say this first. I gave the order. I knew the water would come here.',
        ],
        [
          'Fen',
          who() === 'Brine'
            ? 'If one of them was that I owe you a plum, I remember.'
            : 'Did you think a little water on the books would get me out of this room?',
        ],
        [
          who(),
          who() === 'Brine'
            ? 'Oh, shut up. Come here.'
            : 'I thought there was nobody down here. I checked the book eight times.',
        ],
        [
          'Fen',
          who() === 'Brine'
            ? 'You came all the way down.'
            : 'There’s your trouble. I’ve been meaning to put myself in it for years.',
        ],
        [
          'Fen',
          'I had all that time on the table to think about the last plate. I left space at the bottom for one more name.',
        ],
        ['You', 'Whose?'],
        ['Fen', 'I’ve no idea. That’s the point.'],
      ]);
      return;
    }
    const s = r.s;
    if (!s.saved)
      return r.say([
        [
          'Fen',
          s.sling
            ? 'The paper’s in the sling. The big pedal on the book side is the last thing holding it.'
            : 'The binder makes a sling. Once I’ve got it on that crate we can dry the pages.',
        ],
      ]);
    if (!s.proof) return r.say([['Fen', 'The plate is still in the press. Mum hid the key in the seed bank.']]);
    if (s.wet && !s.seal)
      return r.say([['Fen', 'The ink ran. We need another copy. The old glass archive is north of the library.']]);
    if (!s.settled)
      return r.mark('settled', [
        ['Fen', 'Let’s take the whole thing back to the pump gallery and decide what to put on the last page.'],
        ['Fen', 'Could you come? There’s a question I want to ask you, with both your ears. Both pairs, I mean.'],
      ]);
    return;
  }
  if (!r.s.witness) {
    r.mark(
      'witness',
      [
        ['Fen', 'Oh, good.'],
        ['You', 'I know that voice.'],
        [
          'Fen',
          'What I didn’t notice when the water went down is that the whole floor rocks. I weigh two. This chest weighs five. Across from us there’s seven in paper.',
        ],
        ['Fen', 'The brake only comes off when we’re level. I can’t step away and hold it down.'],
        ['You', 'I have an idea about weighing different amounts.'],
      ],
      () => lineRescue(r),
    );
    return;
  }
  if (r.s.ferry && !r.s.sling) return lineRescue(r);
  r.say([
    [
      'Fen',
      !r.s.binding
        ? 'There should be a sling in the bindery and a handline from the ferry. Either would get me off this thing.'
        : !r.s.sling
          ? 'The eye of the sling goes under the little block on the book side. Can you get in there?'
          : 'Stand on the big pedal in front of my chest when you’re ready to take the brake off.',
    ],
  ]);
}

function survivors(r, chest, water) {
  const group = at(0, 0, 0, 0, r.live);
  const fen = character(group, 'Fen', [2.087, 1.576, 1.211], 2.086, 0, 0, 0, PI);
  const who = operator(r, 3.699, 0.553, -4.811, () => r.s.safe && !r.s.settled);
  const quay = sideTable(r.fixed, 3.881, -4.744, 2.432, 0.552, 0.684);
  r.block(3.881, -4.744, 2.432, 0.684, 0.554);
  lantern(quay, 1.052, 0.553, 0, 0.956);
  const channel = at(0, 0, 0, 0, r.live);
  post(channel, 2.774, -4.701, 0.553, 0.183, 0.044, brass());
  rod(channel, [plates - 0.112, 0.611, -0.887], [2.774, 0.67, -4.701], 0.016, brass());
  const bridge = at(2.789, 0.583, -3.448, -0.159, channel);
  box(bridge, 0.384, 0.063, 2.316, mat('deck'), 0, -0.065, 1.158);
  for (const side of [-1, 1]) box(bridge, 0.035, 0.033, 2.312, brass(), side * 0.173, -0.023, 1.158);
  r.light(3.164, 1.435, -4.171, 0xffcc84, 7.311, 4.335);
  let t = 0;
  const talk = () => sayHello(r, who);
  r.action(2.993, 0.717, -4.312, () => (r.s.settled ? null : r.s.safe ? 'Talk to Fen' : 'Call to Fen'), talk, {
    radius: 1.512,
    lip: 0.383,
  });
  r.action(plates, 1.578, -0.107, () => (r.s.safe ? null : 'Talk to Fen'), talk, { radius: 1.524, lip: 0.716 });
  r.animate((dt, now, reset) => {
    if (reset) t = r.s.safe ? 1 : 0;
    const prev = t;
    t = r.s.safe ? Math.min(1, t + dt * 0.312) : 0;
    const x = plates + t * (2.991 - plates),
      z = 0.506 - 5.202 * t;
    const moving = t > 0 && t < 1;
    let y = chest.y;
    const waterborne = r.s.wet && t > 0.408 && t < 0.61;
    if (t < 0.28) {
      // A leap over the lip of the type case onto the moving floor.
      const u = t / 0.28;
      y += 0.527 * (1 - u) + 0.367 * sin(PI * u);
    } else if (t < 0.644) {
      if (r.s.wet) {
        const u = clamp((t - 0.286) / 0.157, 0, 1);
        y = lerp(chest.y, water.height - 0.072, u) + 0.282 * sin(PI * u) + 0.016 * sin(now * 14);
        y = lerp(y, 0.594, smoothstep(t, 0.55, 0.634));
        if (t > 0.408 && prev <= 0.408) sfx.splash(0.646);
        const wakes = water.plane.material.uniforms;
        if (waterborne && Math.floor(t * 18) !== Math.floor(prev * 18))
          (Math.floor(t * 18) % 2 ? wakes.wakeA : wakes.wakeB).value.set(r.x + x, r.z + z, 0);
      } else {
        const u = clamp((-z - 1.201) / 2.247, 0, 1);
        y = lerp(chest.y, 0.584, u) + 0.022 * abs(sin(t * PI * 11));
      }
    } else if (t < 0.789) {
      // Across the wet bank and down to the lower step.
      const u = (t - 0.644) / 0.145;
      y = 0.589 * (1 - u) + 0.156 * sin(PI * u);
    } else {
      const u = (t - 0.789) / 0.211;
      y = 0.553 * u + 0.331 * sin(PI * u);
    }
    group.position.set(x, y, z);
    fen.pose(
      dt,
      now,
      moving ? 0.83 : r.px - x,
      moving ? -4.81 : r.pz - z,
      !r.s.settled,
      moving ? 1.654 : 0,
      waterborne,
    );
    if (moving) fen.shade.visible = false;
    channel.visible = r.s.ferry || r.s.sling;
    bridge.visible = r.s.safe && !r.s.wet && t < 1;
    bridge.rotation.x = -Math.atan2(chest.y - 0.583, 2.275);
    bridge.scale.z =
      (sin(PI * 0.5 * smoothstep(t, 0, 0.264)) * (1 - smoothstep(t, 0.717, 1)) * hypot(2.275, chest.y - 0.583)) /
      2.275;
  });
}

export function cistern(r) {
  const g = r.fixed;
  const water = pool(r, 0, 0, 8.736, 6.644, () => 0.505, 0x175463);
  coping(r, 0, 0, 8.736, 6.644, 0.588, 0.316);
  for (const x of [-4.91, 4.91])
    for (let i = 0; i < 2; i++)
      quay(r, x - Math.sign(x) * (0.024 + i * 0.173), 0, 0.206, 1.526, 0.208 + i * 0.179);
  for (const [z, h, d] of [
    [-3.977, 0.196, 0.281],
    [-3.717, 0.392, 0.27],
    [-3.416, 0.59, 0.338],
    [-3.044, 0.768, 0.449],
    [-2.602, 0.952, 0.458],
    [-0.408, neutral, 3.959],
  ]) {
    quay(r, 0, z, 1.653, d, h, true);
  }
  const books = platform(r, -plates, 0, 2.694, 2.568, 0.375, 1.492, 'Atlas', false);
  const chest = platform(r, plates, 0, 2.694, 2.568, 0.375, 1.492, 'Type', false);
  bookCrate(r, books.a);
  caseOfType(chest.a);
  const lid = r.block(-plates, -0.31, 0.929, 0.644, 1.28, 1.21);
  const paper = r.block(-plates, 0.547, 1.531, 0.911, 1.927, 1.044);
  const wood = r.block(plates, 0.547, 1.496, 0.907, 1.578, 1.044);
  const bar = at(0, roof, 0, 0, g);
  box(bar, 7.17, 0.178, 0.217, iron(), 0, -0.089, 0.537);
  for (const x of [-plates, plates]) {
    wheel(bar, x, 0, 0.536, 0.331, brass(), false);
    rod(bar, [x, 0, 0.537], [x, 1.173, 0.537], 0.081, iron());
  }
  const on = (box, x) => r.p.onGround && abs(r.px - x) < 1.342 && abs(r.pz) < 1.282 && r.p.pos.y >= box.y - 0.047;
  function mass() {
    return displacement(r.s, on(books, -plates) ? -load(r) : on(chest, plates) ? load(r) : 0);
  }
  swingWeights(r, buildGauge(r), mass);
  survivors(r, chest, water);
  const progress = () => {
    if (!r.s.witness) return sayHello(r, () => (r.s.bet === 2 ? 'Vale' : 'Brine'));
    if (!r.s.binding) return r.toast('There’s no sling on the hook.');
    const { books: b, chest: c } = mass();
    if (b !== c) return r.toast('Books ' + b + '   ·   Chest ' + c, 'The floor has to be level.');
    if (abs(books.y - neutral) > 0.034) return r.toast('The floor’s still moving.');
    if (!r.s.sling) {
      if (r.p.form !== 'rat') return r.toast('The eye’s too small for a paw.');
      r.mark('sling', [
        ['The sling', 'The hook catches. The rope overhead takes three units of weight.'],
        [
          'Fen',
          r.s.safe
            ? 'The water’s coming out, too. Pull on the pedal beside the books.'
            : 'My turn. Stand on the big pedal by the chest and take off the brake.',
        ],
      ]);
      return;
    }
    if (r.p.form !== 'cat') return r.toast('You can’t reach both handles at once.');
    if (!r.s.safe) {
      crossing(r);
      r.mark('safe', [
        ['Fen', 'The brake’s off. I can see the end of the bridge.'],
        ['You', 'I’ve got you.'],
        ['Fen', 'I can do it. Don’t take your paws off the handles.'],
        ['A long breath', 'Four little footprints appear where the bridge meets the dock.'],
        ['Fen', 'Now the other side. Pull on the pedal under the books.'],
      ]);
      return;
    }
    r.mark('saved', [
      ['A creak', 'The bookcase rises out of the reach of the water.'],
      [
        'Fen',
        r.s.wet
          ? 'All that blue coming out of the pages. Look. We’ll have to print it again.'
          : 'Dry as dust. Oh, I love dust.',
      ],
      ['Fen', 'Come sit with me at the foot of the ferry.'],
    ]);
  };
  r.action(
    -plates,
    1.159,
    -0.629,
    () =>
      !books.on(0) || r.s.saved ? null : !r.s.sling ? 'Fasten the sling' : r.s.safe ? 'Lift the books' : null,
    progress,
    { radius: 0.783 },
  );
  r.action(
    plates,
    1.199,
    -0.561,
    () => (chest.on(0) && r.s.sling && !r.s.safe ? 'Lift the brake' : null),
    progress,
    { radius: 0.745, priority: 0.637 },
  );
  r.animate((dt, t, reset) => {
    const { difference } = mass();
    const bias = r.s.saved ? 0 : clamp(difference * 0.096, -0.433, 0.433);
    const dip = r.s.wet && !r.s.sling && difference > 3 ? 0.245 : 0;
    const target = neutral - bias - dip;
    if (reset) {
      books.set(target);
      chest.set(neutral + bias);
    } else {
      for (const [plate, x, level] of [
        [books, -plates, target],
        [chest, plates, neutral + bias],
      ]) {
        const carried = on(plate, x) && !plate.on(0),
          was = plate.y;
        plate.step(level, dt, 0.736);
        if (carried) r.p.pos.y += plate.y - was;
      }
    }
    lid.bot = books.y + (r.s.sling ? -0.277 : 0.176);
    lid.top = lid.bot + 0.082;
    paper.bot = books.y;
    paper.top = books.y + 1.049 + (r.s.saved ? 0.742 : 0);
    wood.bot = chest.y;
    wood.top = chest.y + 0.511;
  });
  easel(
    r,
    -3.527,
    -4.174,
    'Floor brake',
    [
      [
        'The rocking floor',
        'Put the spare weights on the book side, over the middle or by the type chest. A weight in the middle doesn’t tip the floor.',
      ],
      [
        'The sling',
        'Fit the little eye under the block beside the books. When the floor is level the chain will take some weight.',
      ],
      [
        'Two large pedals',
        'The chest side lets the bridge down. The book side hoists the load. Work them in that order and keep the floor level for each pull.',
      ],
    ],
    -0.654,
  );
  easel(
    r,
    -5.162,
    1.884,
    'High water',
    [
      ['Painted just above the water', '1922. All dry except the cooks.'],
      ['Painted over that', '1937. Six rooms lost. One good leg of ham washed up at the bottom of the stairs.'],
      ['Wet chalk', 'Today.'],
    ],
    1.913,
  );
  const side = at(0, 0, 5.516, PI, g);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.768,
      h = 1.899 + 0.417 * cos(i * 1.163);
    tube(side, [x, 0.071, 0], [x, h, 0], 0.106, brass());
    wheel(side, x, h + 0.039, 0.122, 0.218, iron());
    rod(side, [x - 0.337, h - 0.093, 0], [x + 0.397, h - 0.093, 0], 0.048, copper());
  }
  for (const x of [-4.983, 4.976]) vase(g, x, 4.767, 2.677, 'fern');
  r.light(2.337, 2.951, 0.371, 0xffd3a6, 8.375, 5.601);
}

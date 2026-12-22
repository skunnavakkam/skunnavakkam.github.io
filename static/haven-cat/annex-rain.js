import { reserve } from './annex-reserve.js';
import { headRace } from './annex-head.js';
import { cloudRoom } from './annex-cloud.js';
import { saltGarden } from './annex-salt.js';
import { rainClock } from './annex-weather.js';
import { roofModel } from './annex-town.js';
import { serviceGallery } from './annex-gallery.js';
import { underbridge } from './annex-bridge.js';
import { relayHouse } from './annex-relay.js';
import { copyDesk } from './annex-copy.js';
import {
  at,
  box,
  brass,
  iron,
  trim,
  pale,
  tablet,
  textPlate,
  contact,
  sprig,
  vase,
  lantern,
  rug,
  character,
  scroll,
  cabinet,
  sideTable,
  easel,
  clock,
} from './annex-art.js';
import { counter } from './annex-rooms.js';
import { returnLift } from './annex-helpers.js';
import { rainRoof } from './annex-rainroof.js';
import { witnessWalk } from './annex-observe.js';
import { compare, describe, observation } from './annex-rainlogic.js';
import { clack } from './sound.js';

function orlo(r) {
  const s = r.s;
  if (!s.bureau)
    return r.mark('bureau', [
      ['Orlo', 'Ah. Did you get my letter?'],
      ['You', 'You built a spare basin.'],
      ['Orlo', 'It drains the garden. Keeps the works dry. Sixteen tests, sixteen successes.'],
      [
        'Wick',
        'He’s right, you know. Every afternoon he proves the place will stay dry. Then I spend the night wringing out my socks.',
      ],
      ['You', 'What did it do last night?'],
      ['Wick', 'Nobody knows. They made us get off the walk.'],
      [
        'Orlo',
        'Try it yourself in the east hall. Two strokes of the piston, then the water goes into the green tank.',
      ],
      [
        'Orlo',
        'Bring me two slips that disagree about that and agree on everything but one other thing. Then I’ll open the service gallery.',
      ],
    ]);
  if (s.complete)
    return r.say([
      [
        'Orlo',
        'For years and years I wanted somebody to write about that basin. I’ve decided what I want the first line to be.',
      ],
      ['Orlo', '“It was a good thing the floorboards were loose.”'],
    ]);
  if (s.verified)
    return r.say([['Orlo', 'The big storm gate is in the reserve, at the southeast end. Wick’s got the key.']]);
  if (s.bypass)
    return r.say([
      [
        'Orlo',
        'One thing we’ve never done is send a full head of water through without a blessed thing on the walk.',
      ],
      [
        'Orlo',
        s.header
          ? 'The main gate’s unlocked. We can set the full head from the relay house.'
          : 'We’d need the main gate in the northeast chamber.',
      ],
    ]);
  if (s.experiment)
    return r.say([
      [
        'Orlo',
        'A little post of iron can do the job of a roomful of visitors. The new bracket should fit in the service gallery.',
      ],
      ['Orlo', 'What surprises me is that I didn’t see it. I laid that floor.'],
    ]);
  if (s.inquiry)
    return r.say([
      [
        'Orlo',
        'You can put some weights at the far end of the walk. We ought to see if it’ll take a sample with nobody at the tap.',
      ],
      [
        'Wick',
        s.remote ? 'I’ve oiled the relay.' : 'The relay needs a part from the copy desk in the southwest corner.',
      ],
    ]);
  return r.say([
    [
      'Orlo',
      !s.observed
        ? 'The witness walk is the hall to the east. Take the steps at the north end of the tank.'
        : s.lostRain && !s.heldRain
          ? 'You saw it spill. Sixteen times I’ve sat there through the second stroke, and it never once did that.'
          : !s.lostRain
            ? 'The same result again. I had a lovely view from that walk.'
            : 'Very peculiar. Bring the two slips over, will you?',
    ],
    [
      'Wick',
      'The rack in this room keeps the last eight slips. A brass clip on one, then a brass clip on the other.',
    ],
  ]);
}
function wick(r) {
  const s = r.s;
  if (s.complete)
    return r.say([
      ['Wick', 'There’s a very boring job going. You’d be paid every morning that my socks stayed dry.'],
      ['You', 'How much?'],
      ['Wick', 'One dry sock.'],
    ]);
  if (s.emptyTrial || s.bypass)
    return r.say([
      [
        'Wick',
        s.emptyTrial
          ? 'Mine said the tap would be dead if there was nobody out there. It still bothers me that it worked.'
          : 'I’ve put your trial in the book.',
      ],
      [
        'Wick',
        'I had an idea about the floor. Sit up all night. I got as far as the word “sit” before I fell asleep.',
      ],
    ]);
  if (s.forecastRain)
    return r.say([
      [
        'Wick',
        'You said you thought the empty walk would ' +
          ['', 'hold the water', 'spill into the works', 'give us no result'][s.forecastRain] +
          '.',
      ],
      [
        'Wick',
        s.remote
          ? 'I’ve put the remote samples in the rack with the others.'
          : 'The old relay ran through the copy desk. That was before someone replaced all the arrows.',
      ],
    ]);
  r.say(
    [
      [
        'Wick',
        'I used to run a wire from the south office all the way to the test tap. We could take the reading before anybody came in.',
      ],
      ['You', 'What did it show?'],
      ['Wick', 'I’ve never tried it. I used the wire to dry my socks.'],
    ],
    () =>
      r.ask(
        'Wick',
        'What will the test do if the walk is completely empty?',
        [
          ['green', 'Fill the reserve.'],
          ['red', 'Spill into the works.'],
          ['no', 'I don’t think we’ll get a reading.'],
        ],
        (answer) => {
          s.forecastRain = { green: 1, red: 2, no: 3 }[answer];
          r.save();
          r.say([['Wick', 'I’ve put mine in my left sock. It’s dry. Good omen.']]);
        },
      ),
  );
}
const slot = (i) => (i - 3.5) * 1.012;
const letter = (i) => 'ABCDEFGH'[i];
function receiptRack(r) {
  const row = counter(r, 0, -1.973, 8.226, 0.524, 0.697);
  tablet(row, 0, 1.544, -0.177, 'Test slips', 1.623);
  const brassClip = at(0, 0, 0, 0, r.live);
  box(brassClip, 0.243, 0.123, 0.096, brass(), 0, 1.046, -1.843);
  const tags = [];
  for (let i = 0; i < 8; i++) {
    const x = slot(i);
    box(row, 0.876, 0.859, 0.153, trim(), x, 0.491, -0.085);
    textPlate(row, x, 0.381, 0.396, letter(i), 0.266, 0.177);
    const sheet = at(x, 0.604, -1.956, 0, r.live);
    box(sheet, 0.648, 0.647, 0.029, pale(), 0, 0, 0);
    for (const y of [0.104, 0.189, 0.273]) box(sheet, 0.516, 0.014, 0.022, iron(), 0, y, 0.024);
    tags.push({
      sheet,
      hold: textPlate(sheet, 0, 0.451, 0.027, 'HELD', 0.617, 0.211),
      spill: textPlate(sheet, 0, 0.451, 0.027, 'SPILL', 0.617, 0.211, 0, 'clay'),
    });
    const prompt = () => {
      const v = r.s.observations[i];
      if (!v) return null;
      const o = observation(v);
      return (
        (r.s.citation === i + 1 ? 'Unclip ' : r.s.citation ? 'Compare ' : 'Clip ') +
        letter(i) +
        ' · ' +
        (o.cat ? 'Cat ' : 'Rat ') +
        (o.aboard ? 'aboard' : 'off') +
        ' · ' +
        (o.held ? 'Held' : 'Spilled')
      );
    };
    r.action(
      x,
      0.661,
      -1.481,
      prompt,
      () => {
        const s = r.s,
          idx = s.citation - 1;
        clack(0.635);
        s.citation = idx < 0 ? i + 1 : 0;
        r.save();
        if (idx === i) return;
        const a = s.observations[idx],
          b = s.observations[i];
        if (idx < 0) return r.toast('Receipt ' + letter(i), describe(b), 3.1);
        const verdict = compare(a, b);
        if (!verdict.ok || s.inquiry)
          return r.say([
            ['Receipt ' + letter(idx), describe(a)],
            ['Receipt ' + letter(i), describe(b)],
            ['Orlo', verdict.line],
          ]);
        r.mark('inquiry', [
          ['Orlo', verdict.line],
          ['Wick', 'Do you think the machine likes cats?'],
          ['Orlo', 'I think the machine is indifferent to cats. I’m not entirely sure about the floor.'],
          [
            'Wick',
            'There’s a rack of lead weights at the other end of the walk. Put some down and try the relay from the south office.',
          ],
          ['Orlo', 'I’ve opened the gallery at the east end. The service shaft leads down beneath the floor.'],
        ]);
      },
      { radius: 0.848 },
    );
  }
  r.animate(() => {
    const s = r.s;
    brassClip.visible = !!s.citation;
    brassClip.position.x = slot(s.citation - 1);
    for (let i = 0; i < 8; i++) {
      const value = s.observations[i];
      const { sheet, hold, spill } = tags[i];
      sheet.visible = !!value;
      hold.visible = !!(value & 32);
      spill.visible = !hold.visible;
    }
  });
  easel(
    r,
    -4.773,
    -1.564,
    'Carbon book',
    () => {
      const rows = r.s.observations
        .map((v, i) => (v ? ['Receipt ' + letter(i), describe(v)] : null))
        .filter(Boolean);
      return rows.length
        ? rows
        : [
            [
              'The book',
              'No samples yet. The newest receipt will be A. Each one pushes the older ones along the rack.',
            ],
          ];
    },
    1.29,
  );
}
function rainOffice(r, go) {
  returnLift(r, go, 'Pump Gallery');
  const g = r.fixed;
  receiptRack(r);
  const table = counter(r, 0.351, 1.891, 3.569, 0.622, 1.095);
  const host = character(r.live, 'Orlo', [2.572, 2.836, 2.267], 2.173, -0.379, 0.641, 1.681);
  const youth = character(r.live, 'Wick', [1.882, 1.357, 0.965], 1.729, 1.212, 0.639, 1.678);
  r.animate((dt, t) => {
    host.pose(dt, t, r.px, r.pz);
    youth.pose(dt, t, r.px, r.pz);
  });
  r.action(-0.379, 0.755, 1.679, 'Talk to Orlo', () => orlo(r), { radius: 1.478, lip: 0.877 });
  r.action(1.212, 0.769, 1.679, 'Talk to Wick', () => wick(r), { radius: 1.478, lip: 0.877 });
  lantern(table, -1.493, 0.626, 0.174, 0.821);
  sprig(table, 'reading', 0.018, 0.629, 0.184, 0.371);
  sprig(table, 'mug', 1.422, 0.622, 0.185, 0.137);
  r.light(0.17, 1.772, 1.236, 0xffcc7b, 9.521, 5.386);
  rug(g, 0.279, 1.963, 5.474, 3.639, 2);
  for (const side of [-1, 1]) {
    const a = cabinet(g, side * 3.514, -4.927, 2.836, 1.324, 0.857);
    r.block(3.514 * side, -4.927, 2.833, 0.851, 1.322);
    clock(a, 0, 0.988, 0.017, 0.557, 0.879);
    lantern(a, 1.081 * side, 1.328, 0.022, 0.981);
    for (let k = 0; k < 3; k++) scroll(a, -side * 0.967, 1.368 + k * 0.176, 0.011, 0.126, 0.787);
    vase(g, side * 4.895, -3.558, 1.917, 'fern');
  }
  const couch = at(-3.823, 0, 4.547, 2.964, g);
  sprig(couch, 'settee', 0, 0, 0, 0.901);
  r.block(-3.823, 4.547, 2.219, 0.927, 0.571);
  contact(couch, 0, 0, 0, 2.843, 1.616);
  const tray = sideTable(g, -4.111, 2.996, 1.842, 0.447, 0.794);
  r.block(-4.111, 2.996, 1.85, 0.801, 0.45);
  sprig(tray, 'tea', 0, 0.449, 0, 1.409, 0, 'w');
  r.action(-4.021, 0.58, 2.698, 'Read the invitation', () =>
    r.say([
      [
        'Orlo’s invitation',
        'Come to the Inspection of the Spare Basin, followed by sponge cake. Stand on the witness walk. Please arrive hungry.',
      ],
      ['Wick’s addition', 'The cake is much better than last year. I brought it.'],
    ]),
  );
  easel(
    r,
    3.146,
    0.687,
    'Rain Office',
    [
      [
        'The old weather lab',
        'East for the witness walk and service gallery. West for the roof model and copy desk. The remote test switch is in the relay house to the south.',
      ],
      [
        'On blue card',
        'For full pressure, ask at the head race beyond the salt garden. The clocks run on the north side.',
      ],
    ],
    -1.223,
  );
}
export function rainRoom(r, go) {
  rainRoof(r);
  ({
    0: rainClock,
    1: saltGarden,
    2: cloudRoom,
    3: headRace,
    4: roofModel,
    5: rainOffice,
    6: witnessWalk,
    7: serviceGallery,
    8: copyDesk,
    9: relayHouse,
    10: underbridge,
    11: reserve,
  })[r.id]?.(r, go);
}

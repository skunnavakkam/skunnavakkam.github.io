// Physical evidence stays where it was found. Each experiment is an action
// on an appliance in the world, never a choice in a quiz or a timed round.
import { THREE as T, scene, model, cyl, flat, box, sfx } from './engine.js';
import { P } from './player.js';
import { W } from './world.js';
import { ask, say, toast, dialog } from './hud.js';
import { boardQuestion, canBet, receipt, resultText, offerEncore } from './wagers.js';
import { settleBet, offersEncore, pending } from './mana.js';
import { flags, story, cheese, inv, save } from './story.js';
import { at } from './details.js';
import { oddsBoard, meetingScreen, repaint } from './case-art.js';

const S = W.spots;
const titles = ['Pip’s cheddar', 'Dot’s cheese', 'Quorum’s sharp cheddar'];
const near = (x, z, r) => Math.hypot(P.pos.x - x, P.pos.z - z) < r;
const enough = () => flags.single && flags.heater && flags.pair;
const readings = ['single', 'heater', 'pair'];

export function investigation(complete, announce) {
  const pieces = cheese.map((id, i) => {
    const wedge = model('cheese', 0.097);
    wedge.rotation.y = [0.438, -0.43, 1.321][i];
    wedge.position.set(...S[id]);
    scene.add(wedge);
    const seat = at([-5.614, -5.186, -5.4][i], 0.014, 21.627, i * 0.651);
    cyl(seat, 0.08, 0.065, 0.005, flat(0x98755d), 0, 0.001, 0, 16);
    cyl(seat, 0.077, 0.06, 0.006, flat(0xffedcb), 0, 0.006, 0, 16);
    const slice = model('cheese', 0.058);
    slice.position.y = 0.014;
    seat.add(slice);
    return { id, wedge, seat, slice };
  });
  const red = flat(0xbd4c25, { emissive: 0xf16835, emissiveIntensity: 1.7 });
  const tea = at(4.25, 0.925, 38.771);
  const pilot = cyl(tea, 0.145, 0.146, 0.015, red, 0, 0.001, 0, 24);
  const steam = new T.Group();
  tea.add(steam);
  const wisps = Array.from({ length: 7 }, () => {
    const m = new T.Mesh(
      new T.SphereGeometry(0.01, 6, 4),
      new T.MeshBasicMaterial({ color: 0xfffbee, transparent: true, depthWrite: false }),
    );
    steam.add(m);
    return m;
  });
  const filaments = at(21.91, 0, 31.409);
  for (let i = 0; i < 6; i++) cyl(filaments, 0.13, 0.13, 0.009, red, 0, 1.941 + i * 0.037, 0, 18);
  box(scene, 0.04, 0.105, 0.076, flat(0x303538), 21.703, 0.526, 31.409);
  const rocker = box(scene, 0.027, 0.074, 0.05, flat(0xbf4231), 21.677, 0.541, 31.409);
  let black = 0,
    heat = false,
    water = false;
  function machines() {
    pilot.visible = steam.visible = water;
    filaments.visible = heat;
    rocker.rotation.z = heat ? 0.24 : -0.24;
  }
  function sync() {
    for (const { id, wedge, slice, seat } of pieces) {
      wedge.visible = story.chapter === 1 && !flags[id];
      seat.visible = story.chapter === 1 || story.chapter === 2;
      slice.visible = !!flags['gave' + id] && story.chapter === 1;
    }
    repaint(
      W.T.odds,
      oddsBoard,
      !!flags.stage,
      flags.betRat ? 'rat' : flags.betLoad ? 'load' : '',
      !!flags.paid,
      !!flags.account,
      offersEncore(flags),
      pending(story.wallet, 'encore'),
    );
    repaint(W.T.wallOn, meetingScreen, !!flags.retract, !flags.stage);
    W.setWall(!!(flags.climb || flags.stage));
    machines();
  }
  function reset() {
    black = 0;
    heat = false;
    water = !!flags.fire && !flags.stage;
    sync();
  }
  let reading = false;
  const boardView = {
    eye: new T.Vector3(3.139, 1.07, 16.21),
    focus: new T.Vector3(3.139, 1.07, 18.381),
    detail: true,
    fov: 45,
  };
  function readBoard() {
    reading = true;
    const morning = 'Who keeps opening the windows? Someone’s drawn a paw print under the second answer.';
    if (offersEncore(flags)) {
      const line = flags.stage ? morning : 'The odds are crossed out. Under the answer, a folded sheet of music.';
      return say(
        [
          ['Aumann Hall', line],
          ['The Pianist', 'I heard you play. Let’s see if those paws can do it twice.'],
        ],
        () => offerEncore(sync),
      );
    }
    if (flags.stage) return say([['Aumann Hall', morning]]);
    if (!flags.met)
      return say([
        [
          'Aumann Hall',
          '“Tuesday’s blackouts. Bets close when the panel opens.” A little yellow wing scale is stuck in the ink.',
        ],
      ]);
    const bet = story.wallet.bets.find((b) => b.market === 'blackout');
    if (bet)
      return say([
        [
          'Aumann Hall',
          bet.result
            ? 'Overload. ' + resultText(bet) + '.'
            : receipt(bet) + '. The bet settles when the cause is known.',
        ],
      ]);
    if (flags.paid || flags.betRat || flags.betLoad)
      return say([
        ['Aumann Hall', 'Tuesday. Power lost to the garden at 4:03 and 8:02. Both outages lasted about a minute.'],
      ]);
    const record = (id) => {
      if (id !== 'betOpen') delete flags.betOpen;
      flags[id] = true;
      if (flags.notice) save();
      else complete('notice');
      sync();
      sfx.page();
    };
    const skip = () => record('betOpen');
    const askAgain = () => boardQuestion(askAgain, record, skip);
    if (flags.notice && canBet()) return askAgain();
    say(
      [
        [
          'Aumann Hall',
          '“Why did the garden go dark?” Four times as many people picked a chewed cable as an overload. Bets close when the panel opens.',
        ],
        [
          'Aumann Hall',
          'Two times underlined in ink. 4:03 pm and 8:02 pm. In the margin, a note. “Any witnesses besides the moth?”',
        ],
      ],
      askAgain,
    );
  }
  function collect(id) {
    const i = cheese.indexOf(id);
    complete(id, false);
    sfx.pick();
    sync();
    const notes = [
      'A scrap of paper reads “Page 94. Very good part.”',
      'Two tiny dents in the rind, just the width of a rat’s teeth.',
      'Wrapped in the minutes of last week’s meeting.',
    ];
    toast(titles[i], notes[i], 3.3);
  }
  function quorum() {
    if (flags.paid)
      return say([
        [
          'Quorum',
          flags.stage
            ? 'Pip’s taken over as chair. Apparently being taller shouldn’t count.'
            : 'I used to stand here all night. It’s quite nice to be asked what I saw.',
        ],
      ]);
    if (flags.quorum)
      return say([
        ['Quorum', 'Dot’s the only one with small enough paws for those screws. She’s very proud of that.'],
      ]);
    if (!flags.notice)
      return say([
        [
          'Quorum',
          'A ladder went up this morning. Then a man with a tape measure. Then another man with a shorter tape measure. I’m worried.',
        ],
      ]);
    if (!flags.visit)
      return say(
        [
          [
            'Quorum',
            'Chewed the cable? I have my faults, but I’ve never eaten anything that smells like pennies.',
          ],
          [
            'Quorum',
            'We heard the tea bell, then a click. I ran over in the dark and put the lights back on. Twice.',
          ],
          ['Quorum', 'You can see the cable for yourself. Well. There’s one small procedural difficulty.'],
        ],
        () => complete('visit'),
      );
    if (!inv.cheese)
      return say([
        [
          'Quorum',
          inv.delivered
            ? 'Nobody’s eating until everyone has a piece. I didn’t make the rule. I did vote for it.'
            : 'Dot says she could eat a whole wheel. Last time I let her try, she fell asleep in the hole.',
        ],
      ]);
    const carried = cheese.filter((id) => flags[id] && !flags['gave' + id]);
    const all = inv.delivered + carried.length === 3;
    const lines = all
      ? [
          ['Pip', 'Mine’s the one with the book in it.'],
          ['Dot', 'I move that we eat the evidence.'],
        ]
      : [
          [
            'Quorum',
            carried.length === 1
              ? 'I’ll set a place for that one.'
              : 'Two places set. I can hear another small stomach rumbling.',
          ],
        ];
    say(lines, () => {
      for (const id of carried) complete('gave' + id, false);
      if (all) complete('quorum');
      else sfx.pick();
      sync();
    });
  }
  function switchLoad(device) {
    if (black > 0) return;
    if (device === 'single') water = !water;
    else heat = !heat;
    sfx.power();
    if (water && heat) {
      black = 2.28;
      heat = water = false;
      W.setLights(false);
      complete('pair', false);
      toast('A click under the deck', 'The garden goes dark.', 2.47);
    } else if (heat || water) {
      const reading = heat ? 'heater' : 'single';
      const seen = flags[reading];
      complete(reading, false);
      if (!seen) toast(heat ? 'Warm air' : 'The kettle hums', 'The garden stays lit.', 2.4);
    }
    machines();
    if (enough()) complete('tested', false);
  }
  function update(dt, t) {
    if (!dialog.open) reading = false;
    if (black > 0 && (black -= dt) <= 0) {
      W.setLights(true);
      sfx.power();
    }
    if (water && near(4.25, 38.771, 8)) {
      wisps.forEach((w, i) => {
        const f = (t * 0.764 + i * 0.14285) % 1;
        w.position.set(
          0.045 * f * Math.sin(t * 2 + i * 0.73),
          0.268 + 0.276 * f,
          -0.02 + 0.022 * Math.sin(f * 6 + t),
        );
        w.scale.setScalar(0.5 + f * 3.5);
        w.material.opacity = 0.14 * Math.sin(f * Math.PI);
      });
    }
  }
  function lumen() {
    if (!flags.paid)
      return say([
        ['Lumen', 'The lights went out in the garden. Upstairs everyone carried on arguing about lunch.'],
      ]);
    if (black > 0) return say([['Lumen', 'That’s it. That’s the sound I heard.']]);
    if (!flags.tested) {
      const n = readings.filter((id) => flags[id]).length;
      const text = !n
        ? 'I was here both times. A kettle boiling in the Bayes kitchen, a little crowd around the patio heater. Then the click.'
        : flags.pair
          ? 'That’s the same click. If I say I’m sure again, someone will want to know how I ruled the other things out.'
          : 'All the lights are still on. This is where I sat yesterday. It was colder then.';
      return say([['Lumen', text]]);
    }
    ask(
      'Lumen',
      'I’ve got the log from both tea breaks. What do you think happened?',
      [
        ['heaterFault', 'The heater trips the switch on its own.'],
        ['overload', 'The circuit can’t handle both loads together.'],
        ['ratFault', 'Quorum turned the lights off.'],
      ],
      (answer) => {
        if (answer !== 'overload') {
          complete('wrongTheory', false);
          say([
            [
              'Lumen',
              answer === 'heaterFault'
                ? 'I watched the heater glow under a full string of lights. How do we explain that?'
                : 'But we made it happen ourselves. Quorum was with his nieces.',
            ],
          ]);
          return;
        }
        const reply = flags.betRat
          ? 'You and I both put our names next to that little red line. I think we owe someone an apology.'
          : flags.betLoad
            ? 'You called it in Aumann. I wish I’d taken your side of that bet.'
            : 'You waited to see the evidence. I wish I had.';
        say([['Lumen', reply]], () => {
          heat = water = false;
          machines();
          const bet = settleBet(story.wallet, 'blackout');
          complete('account');
          sync();
          if (bet) say([['Aumann Hall', 'The board settles on overload. ' + resultText(bet) + '.']]);
        });
      },
    );
  }
  function report() {
    ask(
      'Morning meeting',
      'The mic is live. How do you open?',
      [
        [
          'retract',
          flags.betRat ? '“I was wrong about Quorum.”' : '“We owe the family under the deck an apology.”',
        ],
        ['report', '“Last night we ran an experiment.”'],
      ],
      (id) => {
        complete(id, false);
        sync();
        announce();
        if (id === 'retract')
          say([['Quorum', 'I accept. Dot would like a written apology so she can make a paper boat.']]);
        else
          say([
            [
              'Pip',
              'I’ve put the results on the big screen. More people can see them if I stand on the space bar.',
            ],
          ]);
        sync();
      },
    );
  }
  function action() {
    const p = P.pos;
    if (!P.onGround) return;
    if (near(3.139, 18.23, 1.58) && p.x > 1.95 && p.z < 18.42 && p.y < 1.6)
      return { label: 'Read the board', use: readBoard };
    if (story.chapter === 1) {
      for (const { id, wedge } of pieces) {
        if (!wedge.visible) continue;
        const [x, y, z] = S[id];
        if (near(x, z, 0.47) && Math.abs(y - p.y) < 0.237)
          return { label: 'Take the cheese', use: () => collect(id) };
      }
    }
    if (story.chapter === 2 && flags.paid && !flags.account && black <= 0) {
      if (near(4.25, 38.771, 1.101) && p.z < 39.024)
        return { label: water ? 'Switch off the kettle' : 'Put the kettle on', use: () => switchLoad('single') };
      if (near(21.91, 31.409, 1.14))
        return { label: heat ? 'Turn off the heater' : 'Turn on the heater', use: () => switchLoad('heater') };
    }
  }
  return {
    sync,
    reset,
    update,
    action,
    quorum,
    lumen,
    report,
    collect,
    get frame() {
      if (!reading || !dialog.open) return null;
      // Reserve the bottom of the view for the conversation. Let the
      // handwriting carry the scene, even if a rat walked up from the side.
      const height = Math.max(dialog.options ? 3.19 : 2.07, (2.365 * innerHeight) / innerWidth);
      boardView.eye.y = boardView.focus.y = Math.max(0.39, 1.36 - height * (dialog.options ? 0.246 : 0.117));
      boardView.fov = (360 * Math.atan(height / 4.342)) / Math.PI;
      return boardView;
    },
  };
}

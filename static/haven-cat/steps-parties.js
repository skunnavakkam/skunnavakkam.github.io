import { clack } from './sound.js';
import { stranded } from './steps-state.js';
import { bridgeLatch, clips, ropes } from './steps-rigging.js';
const { hypot, abs } = Math;
const rail = [0.005, 24.476, 6.24];
const home = (s) => (s.exchange ? [-18.178, 13.047, 9.326] : [11.42, 13.25, 9.326]);
const greenhouse = [11.42, 13.667, 9.326];

function family(r) {
  r.next({}, [
    [
      'Tiller',
      'Here’s the bargain. You take me up, I take all four of them up. Nobody gets handed through a window.',
    ],
    ['You', 'I can only see three.'],
    ['Tiller', 'That’s why we’re still here. He got under the porch and now he won’t come out.'],
    ['Tiller', 'He’s following a beetle. If you can believe it.'],
  ]);
}
function coax(r) {
  const joey = r.cast.get('joey');
  if (!joey || !r.actorNear('joey', 1.353) || !r.lineOfSight(joey.x, joey.y + 0.052, joey.z)) return;
  if (!r.rat) {
    r.say([['Tiller', 'All he can see from here is your teeth.']]);
    return;
  }
  r.cast.baby();
  r.cast.voice('joey');
}
function sight(r) {
  r.next({}, [
    ['Knox', 'I flew straight at him and he flew straight at me.'],
    ['You', 'In the house?'],
    [
      'Knox',
      'It’s a terrible thing, a pigeon coming out of a window at you. I can walk. But I can’t go past him again.',
    ],
    [
      'You',
      r.s.canvas
        ? 'A folded blind hangs from Dovetail’s new roller. Its hem is just above my head.'
        : 'The old shutter beats against its stops. Two little blue tails flick under the veranda.',
    ],
  ]);
}
function covered(r) {
  r.next({ curtain: true }, [
    ['Knox', 'Oh. His foot was going nowhere too.'],
    ['You', 'I thought you were frightened of him.'],
    ['Knox', 'I was. Then I thought I’d broken his wing.'],
    ['Knox', 'Anvil’s down at the Red Bridge. I told her I’d bring the weight of a cat.'],
  ]);
}
function unpin(r, i) {
  const clips = r.s.clips | (1 << i);
  clack(0.44);
  if (clips === 3) return covered(r);
  r.set({ clips });
  r.thought('One corner comes loose. The cloth pulls tight at the other end.');
}
function deflect(r) {
  if (r.s.tested) return;
  clack(0.48);
  r.set({ tested: true });
  r.say([
    ['You', 'The board sinks a claw’s width against the brass band. It comes back as I take my weight off.'],
    ['Anvil', 'Good. A full cat with a wet coat. I had a bet with Dovetail.'],
  ]);
}
function reading(r) {
  if (!r.s.tested) {
    r.say([
      ['Anvil', 'That yellow band on the middle rail? The lower edge sits even with the old burn mark.'],
      [
        'Anvil',
        'Dovetail thinks the bridge sags under the weight of a cat. I think a cat just puts its head down and sees more water.',
      ],
    ]);
    return;
  }
  r.next({}, [
    ['Anvil', 'It bends. Pay the carpenter. Would you take a whole family over?'],
    ['You', 'Tiller weighs less than I do, children and all.'],
    ['Tansy', 'There’s a garden chair floating under the next crossing. What do you reckon that weighs?'],
    ['Anvil', 'Ah. That’s a different bet.'],
  ]);
}
function stations(r) {
  r.say(
    [
      [
        'Anvil',
        'Sky Hall has the warm beds. The Glasshouse has the tools. And I’ve got the carpenter and the family the wrong way round.',
      ],
      [
        'Anvil',
        'If we cross, Tansy works the near end and Knox takes the children uphill. If we stay, I need Knox to watch the water for us.',
      ],
      ['Tansy', 'She said she’d go either way as long as she could count to four at the end of it.'],
    ],
    () =>
      r.ask(
        'Anvil',
        'Which way are we going?',
        [
          ['cross', 'Send one party each way over the bridge'],
          ['local', 'Keep everyone on their own bank'],
        ],
        (answer) => {
          const exchange = answer === 'cross';
          r.next({ exchange }, [
            [
              'Anvil',
              exchange
                ? 'Dovetail east, Tiller west to Sky Hall. The lookout stays on the bank till the last one is across.'
                : 'Dovetail up to Sky Hall. Tiller to the Glasshouse. I’ll see if I can get a blanket over there when we’re in.',
            ],
            ['Tansy', 'The family is still at Ivy Cottage. They want you to go first.'],
          ]);
        },
      ),
  );
}
function underway(r) {
  if (r.s.trail) return r.cast.rally();
  r.set({ trail: true });
  r.say([
    [
      'Tiller',
      r.s.exchange
        ? 'I’ll take the stone arch or the red planks. If we go by the red one, let me hear the cat call from the other end before we set foot on it.'
        : 'I’m ready.',
    ],
    ['You', 'Four faces in a row. One of them has an antler sticking out of his mouth.'],
    ['Tiller', 'Oh dear. I don’t think the beetle’s coming with us after all.'],
  ]);
}
function arrived(r) {
  if (!r.s.trail) return false;
  const p = home(r.s),
    a = r.cast.get('tiller');
  if (!a || abs(a.y - p[2]) > 0.18 || !r.near(p, 2.41, 0.21) || !r.cast.near('tiller', p[0], p[1], 2.309))
    return false;
  r.next({}, [
    [
      'Tiller',
      r.s.exchange
        ? 'Hot blankets. I might never move again.'
        : 'I can hear the rain on the glass before I even open my eyes. All four in one basket, please.',
    ],
    ['You', 'Something bangs, far down the hill. Then a long sound like a tree being split.'],
  ]);
  return true;
}
function hazard(r) {
  const { exchange } = r.s;
  r.next({}, [
    ['Tiller', 'I can hear water through both windows now.'],
    ['You', 'The Red Bridge?'],
    [
      exchange ? 'Oat' : 'Tansy',
      exchange
        ? 'Gone. Tansy caught the iron ring on the far bank. Under the east approach, almost level with the water.'
        : 'The middle’s gone. Knox went over with it. He got hold of a rung on the east side of the glen.',
    ],
    ['Tiller', 'Take my sling. Bring them in at the Glasshouse.'],
  ]);
}
function rescued(r) {
  const bird = !r.s.exchange;
  r.next({}, [
    [
      bird ? 'Knox' : 'Tansy',
      bird
        ? 'I told her I could keep watch. My feet worked. It was the wood that went.'
        : 'You saw the chair? I was waiting for it to come out, so I could tell the others. It came through the bridge.',
    ],
    ['You', 'All of us up here. Nothing between here and Sky Hall except the glen.'],
    [
      bird ? 'Tansy' : 'Dovetail',
      r.s.canvas
        ? 'The top crossing is still there. It’s locked against dogs, both ends, bolts on the inside.'
        : 'The new strap ought to let the folding bridge down from either side. If the wind’s too strong we still have the gates up at the top.',
    ],
  ]);
}
function pickup(r) {
  const who = stranded(r.s),
    name = who === 'knox' ? 'Knox' : 'Tansy';
  if (r.s.load) {
    r.point(greenhouse, 'Set ' + name + ' on the dry rug', () => rescued(r), { r: 1.306, rise: 0.246 });
    return;
  }
  r.actor(who, 'Fit the sling around ' + name, () => r.hold(true), { form: 'cat', r: 1.007, rise: 0.645 });
  r.actor(
    who,
    'Check on ' + name,
    () => r.thought('The wool’s soaked through. Even the sling weighs more than I do.'),
    { form: 'rat', rise: 0.645 },
  );
}
function cross(r, extra = false) {
  const { s } = r;
  const open = (changes) => {
    clack(0.571);
    if (extra) return r.set(changes);
    r.next(changes, [
      [
        'You',
        changes.spar
          ? 'The two boards settle. On the far end someone has scratched a picture of an elephant.'
          : 'One gate swings gently in the rain. Both ends are open.',
      ],
      ['Anvil', 'Come in out of it. Sky Hall, on the west bank. I’ve got the arrivals.'],
    ]);
  };
  // A second crossing can be opened at leisure. Only the first is needed.
  if (!s.spar && !s.canvas)
    for (const id of ['left', 'right']) {
      r.point(ropes[id], 'Catch the bridge strap', () => r.grip(id, () => open({ spar: true })), {
        form: 'cat',
        r: 0.773,
      });
    }
  for (const d of [-1, 1]) {
    const name = d < 0 ? 'west' : 'east',
      other = d < 0 ? 'east' : 'west';
    if (s[name] || d * r.x > 2.408) continue;
    r.point(
      bridgeLatch(d),
      'Lift the ' + name + ' bolt',
      () => {
        clack(0.534);
        if (s[other]) open({ [name]: true });
        else r.set({ [name]: true });
      },
      { r: 0.631, h: 0.151, screen: 0.092 },
    );
  }
}
function action(r) {
  const { s } = r;
  switch (r.key) {
    case 'ivy':
      r.actor('tiller', 'Meet the family', () => family(r), { r: 1.517 });
      break;
    case 'porch':
      r.actor('joey', 'Put your nose to his', () => coax(r), { r: 1.098, rise: 0.151, form: 'rat' });
      r.actor('tiller', 'Count the little ones', () =>
        r.say([['Tiller', 'He’ll come along behind anything his size. If it goes slowly enough.']]),
      );
      break;
    case 'view':
      r.actor('knox', 'Sit beside the pigeon', () => sight(r), { rise: 0.221 });
      break;
    case 'shade':
      if (s.canvas)
        r.point(ropes.curtain, 'Draw the blind', () => r.grip('curtain', () => covered(r)), {
          form: 'cat',
          r: 0.776,
          rise: 0.16,
        });
      for (const [i, p] of clips.entries())
        if (!(s.clips & (1 << i)))
          r.point(p, 'Free the brass clip', () => unpin(r, i), { r: 0.574, rise: 0.142, h: 0.103, form: 'rat' });
      r.actor(
        'knox',
        'Look into the window',
        () => r.thought('He lifts a foot. The pigeon in the glass lifts a foot.'),
        { r: 0.638, rise: 0.176 },
      );
      break;
    case 'span':
      if (!s.tested)
        r.point(
          rail,
          'Lean against the rail',
          () => {
            if (!r.rat) return deflect(r);
            r.thought(
              'There’s a thin line in the paint where the bottom of the band touches the post. I can’t make it move.',
            );
          },
          { h: 0.641, r: 1.131 },
        );
      r.actor('anvil', s.tested ? 'Report the movement' : 'Join the argument', () => reading(r), { r: 1.592 });
      break;
    case 'banks':
      r.actor('anvil', 'Make a plan with Anvil', () => stations(r), { r: 1.59 });
      r.actor('tansy', 'Make a plan with Tansy', () => stations(r));
      break;
    case 'trail':
      if (!s.trail) r.actor('tiller', 'Set out with the family', () => underway(r), { r: 1.456 });
      else if (s.wait)
        r.actor('tiller', 'Wait on the bank with Tiller', () =>
          r.say([
            ['Tiller', 'He can’t see past me. When he hears a cat on the far side he’ll know where I’m going.'],
          ]),
        );
      else
        r.actor(
          'tiller',
          'Give Tiller a moment',
          () => {
            if (!arrived(r)) r.say([['Tiller', 'No trouble. I’ve walked further with a whole pear in my mouth.']]);
          },
          { r: 0.779 },
        );
      break;
    case 'cut':
      r.actor('tiller', 'Listen with Tiller', () => hazard(r), { r: 1.391 });
      break;
    case 'sweep':
      pickup(r);
      break;
    case 'ridge':
      cross(r);
      break;
  }
}
function call(r) {
  switch (r.key) {
    case 'porch':
      coax(r);
      break;
    case 'trail':
      if (r.s.trail) {
        if (r.s.exchange && !r.s.passed && !r.rat && r.x < -2.68 && r.near([-4.039, 23.84, 6.24], 4.091)) {
          r.set({ wait: false, passed: true });
          r.cast.voice('tiller');
        }
        r.cast.rally();
      } else if (r.actorNear('tiller', 2.344)) underway(r);
      break;
    case 'sweep':
      if (!r.s.load) {
        const n = stranded(r.s),
          a = r.cast.get(n);
        if (a && hypot(r.x - a.x, r.z - a.z) < 9.72) r.cast.voice(n);
      }
      break;
  }
}
function tick(r) {
  switch (r.key) {
    case 'porch':
      if (r.cast.near('joey', 6.567, 35.879, 0.982) && r.actorNear('tiller', 1.406)) {
        r.next({}, [
          ['Tiller', 'One. Two. Three. Four. And a beetle.'],
          ['You', 'Where’s the fifth one going to go?'],
          [
            'Tiller',
            'In my ear, apparently. Go and see about that pigeon at Grand View. We’ll be ready when you come down.',
          ],
        ]);
      }
      break;
    case 'trail':
      arrived(r);
      break;
  }
}
export const parties = { action, call, tick, cross };

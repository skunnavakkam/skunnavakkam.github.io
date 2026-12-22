// Haven Cat — a single-player story on the Lighthaven campus.
import { THREE as T, local, renderer, scene, camera, loadAssets, colliders, sfx, adaptQuality } from './engine.js';
import { assetsReady, buildStep, finishLoading } from './loading.js';
import { titleMenu } from './opening.js';
import { watchGraphics } from './graphics-recovery.js';
import { devMode } from './play-mode.js';
import { afterDawn } from './after.js';
import { batchCampus, cullDetails } from './batch.js';
import { buildWorld, buildings, W } from './world.js';
import { ambience } from './sound.js';
import { blankets } from './rooms.js';
import { createColony } from './colony.js';
import { annexFloor } from './annex-space.js';
import { shadeCampus } from './shadows.js';
import { setDaylight, positionLights } from './daylight.js';
import { P, cam, FORMS, setupPlayer, resetPlayer, canTransform, updatePlayer, resumePerch } from './player.js';
import { setEyeView } from './camera.js';
import { followPath, route, stopWalk, walkTo } from './paths.js';
import {
  showObjects,
  currentEvent,
  nearbyGame,
  isPlaying,
  eventPaused,
  setupGames,
  playGames,
} from './events/games.js';
import { easeView, cutFrom, inCameraMove } from './events/stage.js';
import { makePassage } from './mouse.js';
import { controls } from './controls.js';
import { poof, makeLumen, makeFxTextures, sparkle, updateParts } from './magic.js';
import {
  flags,
  inv,
  story,
  chapters,
  current,
  active,
  destination,
  tracked,
  save,
  checkpoint,
  inventory,
  restore,
  newGame,
  listSaves,
  introduction,
} from './story.js';
import { setupSceneryContact } from './scenery-contact.js';
import { koiBets, resultText } from './wagers.js';
import { chapterPay, performancePay, settleBet } from './mana.js';
import { investigation } from './investigation.js';
import {
  hud,
  toast,
  dialog,
  say,
  chooseReply,
  advance,
  prompt,
  setupHUD,
  ask,
  paused,
  toggleJournal,
  closeJournal,
  openBets,
} from './hud.js';

const { clamp } = T.MathUtils;
let input,
  passage,
  casework,
  continuation,
  koi,
  lumen,
  colony,
  near,
  time = 0,
  travel = 0,
  phase = 0,
  target = 0,
  endDelay = 0;
const S = W.spots;
const distance = (x, z) => Math.hypot(x - P.pos.x, z - P.pos.z);
const at = (place, r) => distance(place[0], place.at(-1)) < r;
const sky = () => (flags.sleptUntilMorning ? 5 : [0, 1, 2, 3, 3.1, 4][story.chapter]);

function transform() {
  if (P.kick > 0 || P.busy > 0 || dialog.open || story.ending) return;
  if (passage?.on) return passage.key('KeyT');
  if (near?.wall && P.onGround) return near.use();
  if (!canTransform()) {
    toast('A tight squeeze', 'There’s no room for whiskers here.');
    sfx.no();
    return;
  }
  P.busy = 0.5;
  P.swapAt = 0.32;
  sfx.poof(P.form);
  poof(P.pos.x, P.pos.y + FORMS[P.form].h * 0.615, P.pos.z, P.form === 'cat' ? 1 : 0.535);
}
function swapped() {
  complete(P.form === 'rat' ? 'transformed' : 'backToCat', false);
}

function setupStory() {
  S.lumen = [-3.174, 0.764, 11.664];

  lumen = makeLumen();
  colony = createColony();
  casework = investigation(complete, finale);
  koi = koiBets(W, P, complete);
  continuation = afterDawn({
    passage,
    sleep: curlUp,
    W,
    P,
    say,
    ask,
    toast,
    clear() {
      stopWalk();
      input.clear();
      if (P.resting) wakeUp();
    },
    phase: () => Math.min(5, phase),
    light: (k) => {
      target = k;
    },
  });
}
function chapterState(i, first = false) {
  victory = encore = null;
  story.chapter = i;
  story.selected = null;
  story.ending = false;
  endDelay = 0;
  target = continuation.phase ?? sky();
  if (first) {
    koi.reset();
    W.markBlankets(flags);
    W.setLights(!!flags.paid);
    W.setFire(!!flags.fire);

    W.valve.rotation.x = flags.valve ? 1.4 : 0;
    W.igniter.position.y = flags.fire ? 1.717 : 1.757;

    if (flags.stage && !story.book) target = Math.max(4, target);
    setDaylight((phase = target));
  } else {
    story.wallet.cash += chapterPay;
    save();
    if (current()) {
      sfx.quest();
      toast(current().title, 'Chapter ' + (i + 1) + ' of ' + chapters.length, 2.41);
    } else toast('Dawn at Lighthaven', 'The campus is yours to explore.', 5.5);
  }
  showProgress();
  casework.reset();
  continuation.sync();
}
function complete(id, playSound = true) {
  if (flags[id]) return;
  flags[id] = true;
  if (story.selected === id) story.selected = null;
  if (playSound) sfx.ok();
  inventory();
  save();
}

let victory, encore;
function songPlayed(score, won) {
  const bet = settleBet(story.wallet, 'encore', score);
  if (!bet) return;
  casework.sync();
  // A completed performance gets one result, even if the player
  // immediately retries from the last chord.
  if (won) encore = bet;
  else save();
  return resultText(bet);
}
function showProgress() {
  W.badges?.forEach((o, i) => {
    o.visible = !!flags[['cups', 'bowling', 'echo'][i]];
  });
}
function eventWon(id) {
  if (id !== 'breaker' && id !== 'climb') {
    story.wallet.cash += performancePay;
    if (flags[id] && id !== 'rhythm') save();
  }
  // The pianist leaves out the other score after a successful performance.
  if (id === 'rhythm' && flags.rhythm) {
    if (flags.heardSong) delete flags.heardSong;
    else flags.heardSong = true;
    save();
  }
  const flag = id === 'breaker' ? 'paid' : id;
  if (!flags[flag]) {
    complete(flag, false);
    showProgress();
    if (flag === 'climb' || flag === 'rhythm') casework.sync();
    if (flag === 'paid') W.setLights(true);
    victory = flag;
  }
  // A newly earned alternate way of recovering a cache, never a free item
  // for a round played before the family asked for its supper.
  if (story.chapter === 1) {
    const piece = { pantry: 'cheese3', echo: 'cheese1' }[flag];
    if (piece && !flags[piece]) {
      // The prize belongs to the player even during the last half-second
      // of the performance. Show the pickup after the camera comes back.
      complete(piece, false);
      victory = piece;
    }
  }
}
function afterRound() {
  if (encore) {
    toast('Encore · ' + encore.score + '%', resultText(encore), 3.56);
    encore = null;
  }
  if (!victory) return;
  const id = victory;
  victory = null;
  if (id.startsWith('cheese')) return casework.collect(id);
  if (id === 'paid') {
    sfx.power();
    return say([
      ['Dot', 'The lights are back! See? Not so much as a scratch on the cable.'],
      ['Quorum', 'Here’s an odd thing. The Bayes kitchen and the east terrace are on the same line.'],
      ['Quorum', 'Both times the lights went out, it was tea time. Lumen was up on the terrace.'],
    ]);
  }
  const sights = {
    ribbon: ['A folded program', 'Tea in the garden at four and eight.'],
    rhythm: ['A note in the margin', '“Kept playing through both blackouts.”'],
    pantry: ['A trail of crumbs', 'The last bit is wrapped in meeting minutes.'],
    cups: ['A rental receipt', 'One patio heater, twice yesterday.'],
    bowling: ['The gym clock is still on time', 'Two different circuits.'],
    echo: ['A note at the desk', '“4:04. Call from under the deck.”'],
    climb: ['The screen wakes up', ''],
  };
  if (sights[id]) toast(...sights[id], 3.2);
}
function homeOfLumen() {
  if (!story.chapter || !current()) return S.lumen;
  if (story.chapter === 1) return [-3.56, 0.808, 25.259];
  if (story.chapter === 2) return [15.42, 0.926, 32.547];
  if (story.chapter === 3) return [14.672, 1.052, 32.677];
  return [-21.747, 1.144, 39.16];
}
function talkToLumen() {
  if (!flags.met)
    return say(introduction(), () => {
      complete('met');
      sfx.quest();
    });
  if (story.chapter === 2) return casework.lumen();
  const lines = [
    'I’ve been in this gazebo all my life. Last night was the first time I could see the stars through the roof.',
    'Pip reads upside down through the gap in the desk. I’ve never seen her turn a page.',
    '',
    'I used to spend hours watching the flames. I was a very short-sighted caterpillar.',
    'There are people here who get up this early on purpose.',
    'I can see my whole home in one drop of dew. And to think I was afraid of the dark.',
  ];
  say([['Lumen', lines[story.chapter]]]);
}
function useValve() {
  complete('valve', false);
  W.valve.rotation.x = 1.4;
  sfx.power();
  toast('Valve open', 'Something clicks on the far side of the tables.');
}
let needle = 0,
  sparks = 0,
  heatDelay = 0,
  primed = false;
const gauge = document.getElementById('pressure');
const hand = document.getElementById('needleLine');
function stopIgnition() {
  gauge.hidden = true;
  primed = false;
  sparks = needle = heatDelay = 0;
  if (!flags.fire) W.igniter.position.y = 1.757;
}
function ignite() {
  if (!primed) {
    primed = true;
    gauge.hidden = false;
    needle = 0;
    sfx.move();
  } else if (heatDelay <= 0) {
    const charge = 0.5 - 0.5 * Math.cos(needle);
    const hit = Math.abs(0.5 - charge) < 0.168;
    sparks = hit ? sparks + 1 : Math.max(0, sparks - 1);
    if (hit) {
      sfx.pick();
      sparkle(...S.igniter, 0xffc255);
    } else {
      sfx.no();
    }
    heatDelay = 0.284;
    if (sparks === 3) {
      stopIgnition();
      useIgniter();
    }
  }
}
function updateIgnition(dt) {
  if (!primed) return;
  if (P.form !== 'cat' || P.pos.y <= 1.529 || !at(S.igniter, 0.613) || dialog.open || !P.onGround)
    return stopIgnition();
  needle += dt * (2.488 + sparks * 0.453);
  heatDelay -= dt;
  hand.style.left = 50 - 50 * Math.cos(needle) + '%';
  document.getElementById('charge').textContent = sparks + ' / 3';
  W.igniter.position.y = heatDelay > 0.17 ? 1.727 : 1.757;
}
function useIgniter() {
  complete('fire', false);
  W.setFire(true);
  W.igniter.position.y = 1.717;
  sfx.fire();
  for (const [x, y, z] of W.fires) sparkle(x, y + 0.11, z, 0xffaa5a);
  toast('A little warmth', 'Both fire tables catch.');
}
function finale() {
  complete('stage', false);
  target = Math.max(4, target);
  W.setWall(true);
  sfx.quest();
  P.bodies.cat.call();
}
function changedFile(slot, created) {
  home(false);
  chapterState(story.chapter, true);
  if (!continuation.indoor) {
    resumePerch((story.book ?? story).landing);
    passage.restore(story.burrow);
  }
  const { name } = listSaves()[slot];
  const where = story.writing ? name : 'Temporary · Export before closing';
  toast(
    created ? 'A new story' : current()?.title || continuation.title || 'A new morning',
    'File ' + (slot + 1) + (where ? ' · ' + where : ''),
  );
}
function findAction(dt) {
  near = null;
  if (dialog.open || story.ending || P.busy > 0) return;
  const p = P.pos;
  if (P.resting) {
    near = { label: 'Wake up', use: wakeUp };
    return;
  }
  const activity = nearbyGame(P, flags);
  const nap = restSpot();
  if (nap >= 0 && P.form === 'cat' && P.onGround) near = { label: 'Curl up for a nap', use: curlUp };
  if (at(homeOfLumen(), story.chapter === 0 ? 2.136 : 1.677) && p.y < 1.767)
    near = { label: 'Talk to Lumen', use: talkToLumen };
  if (activity && (!near || flags.met || !current())) near = activity;
  near = casework.action() || near;
  if (P.form === 'rat' && at(S.quorum, 0.91) && p.y < 0.12 && !activity)
    near = colony.talk() || { label: 'Talk to Quorum', use: casework.quorum };
  if (!koi.busy && distance(4, 44) < 2.464 && (P.onGround || P.swimming))
    near = { label: 'Talk to the koi', use: koi.talk };
  if (
    story.chapter === 4 &&
    flags.climb &&
    !flags.stage &&
    P.onGround &&
    p.y > 0.282 &&
    p.x < -23.122 &&
    Math.abs(p.z - 40.5) < 3.9
  )
    near = P.form === 'cat' ? { label: 'Address the room', use: casework.report } : null;
  if (story.chapter === 3 && !flags.valve && p.x > 21.032 && P.form === 'rat' && at(S.valve, 0.766))
    near = { label: 'Open the valve', use: useValve };
  if (story.chapter === 3 && flags.valve && !flags.fire && P.onGround && p.y > 1.529 && at(S.igniter, 0.613))
    near = P.form === 'cat' ? { label: primed ? 'Strike' : 'Prime the igniter', use: ignite } : null;
  near = continuation.action(near);
  if (!annexFloor() && !carrier()?.riding) {
    const gap = passage.entry(dt);
    near ||= gap;
  }
}

function updateQuest(dt) {
  if (dialog.open || !current()) return;
  if (story.ending) {
    endDelay -= dt;
    if (endDelay <= 0) say(current().end, () => chapterState(story.chapter + 1));
    return;
  }
  if (!active().length) {
    story.ending = true;
    endDelay = flags.stage ? 2.25 : story.chapter === 3 ? 2.487 : 0.403;
    near = null;
  }
}
let purr = null;
function restSpot() {
  return blankets.findIndex(([, x, y, z]) => distance(x, z) < 0.437 && Math.abs(y - P.pos.y) < 0.181);
}
function curlUp() {
  if (P.form !== 'cat' || P.busy || !P.onGround || P.resting || P.inWater) return;
  const i = restSpot();
  if (P.fp) input.releaseLook();
  setEyeView(P, FORMS[P.form], false);
  P.resting = true;
  if (
    (story.book || !flags.sleptUntilMorning) &&
    ((phase >= 2.48 && phase < 3.64) || (target >= 3 && target < 4))
  ) {
    if (story.book) continuation.nap();
    else complete('sleptUntilMorning', false);
    target = 5;
  }
  P.vel.set(0, 0, 0);
  document.body.classList.add('sleeping');
  if (i >= 0) {
    const [name, x, y, z, yaw] = blankets[i];
    P.pos.set(x, y + 0.037, z);
    P.yaw = yaw;
    if (!flags['nap' + i]) {
      complete('nap' + i, false);
      W.markBlankets(flags);
      sfx.pick();
      const n = blankets.filter((_, i) => flags['nap' + i]).length;
      toast(
        n === 5 ? 'Five good naps' : name + ' catnap',
        n === 5
          ? 'You left a paw print on every blanket.'
          : n + (n === 1 ? ' favorite place' : ' favorite places'),
        3.7,
      );
    }
  }
  silencePurr();
  purr = sfx.purr();
}
function wakeUp() {
  P.resting = false;
  document.body.classList.remove('sleeping');
  silencePurr();
}
function silencePurr() {
  if (purr) {
    purr.stop();
    purr = null;
  }
}
function home(synchronize = true) {
  passage.clear();
  const campus = story.book ?? story;
  if (synchronize && (story.burrow || campus.landing)) {
    story.burrow = campus.landing = null;
    save();
  }
  stopWalk();
  stopIgnition();
  input.clear();
  resetPlayer();
  travel = 0;
  near = null;
  silencePurr();
  P.resting = false;
  document.body.classList.remove('sleeping');
  if (synchronize) continuation.sync();
}
function reset() {
  newGame();
  chapterState(0, true);
  home();
  toast(chapters[0].title, 'A new afternoon at Lighthaven.');
}
// Stop at a clear takeoff point for the platforming objectives. The player
// still chooses when to jump, change shape, and speak to a character.
function walkArea(task) {
  const dest = destination(task);
  if (!dest) return null;
  // A two-place experiment can be approached from either district.
  const area = task.other && at(dest, task.search) ? task.other : dest;
  return at(area, 1.12) ? null : [area[0], area.at(-1)];
}
function mapWalk(task) {
  if (
    !task ||
    P.mouse ||
    passage.on ||
    cam.device ||
    carrier()?.riding ||
    (P.pos.y > 3.04 && !annexFloor()?.planWalk)
  )
    return;
  const following = route.points.length && route.task?.id === task.id;
  if (!following && !walkArea(task)) return;
  return {
    label: following ? 'Stop' : 'Walk',
    use() {
      if (!following) stopWalk();
      action('KeyQ');
    },
  };
}
function guidedWalk() {
  if (route.points.length) return stopWalk();
  if (P.pos.y > 3.04 && !annexFloor()?.planWalk)
    return toast('Above the eaves', 'Automatic walking is only available on the ground.', 2.4);
  const task = tracked(true);
  const area = walkArea(task);
  if (!area) return;
  if (!walkTo(...area, task)) toast('No clear path', 'Move into the open and try again.', 2.3);
}
function action(code) {
  if (isPlaying()) return;
  if (dialog.options) return chooseReply(code);
  if (!dialog.open && !paused() && cam.device?.key(code)) return;
  if (code === 'Escape' || code === 'KeyM' || code === 'KeyP' || code === 'KeyB' || code === 'KeyN') {
    if (dialog.open) {
      if (code === 'Escape') advance();
      return;
    }
    input.clear();
    if (code === 'KeyB' || code === 'KeyN') return openBets(code === 'KeyN');
    toggleJournal(code === 'KeyM' ? 'map' : code === 'KeyP' ? 'files' : undefined);
    return;
  }
  if (carrier()?.riding && !paused()) return;
  if (paused()) {
    if (code === 'KeyE') closeJournal();
    return;
  }
  if (dialog.open) {
    if (['Space', 'Enter', 'KeyE'].includes(code)) advance();
    return;
  }
  if (passage.on && code !== 'KeyH') return passage.key(code);
  if (P.resting && ['KeyG', 'KeyF', 'KeyV', 'KeyT', 'Space', 'KeyE'].includes(code)) {
    wakeUp();
    return;
  }
  if (code === 'KeyQ') {
    if (P.resting) wakeUp();
    guidedWalk();
    return;
  }
  if (['KeyG', 'KeyV', 'KeyT', 'Space', 'KeyE'].includes(code)) stopWalk();
  if (code === 'KeyG') curlUp();
  if (code === 'KeyH') document.body.classList.toggle('hidden');
  if (code === 'Space' && (near?.flight === 'runway' || near?.flight === 'open')) return near.use();
  if (code === 'Space') P.jumpQueue = 0.147;
  if (code === 'KeyF' && P.call <= 0) {
    P.bodies[P.form].call();
    P.form === 'cat' ? sfx.meow() : sfx.squeak();
    P.call = 0.769;
    continuation.call();
  }
  if (code === 'KeyT') transform();
  if (code === 'KeyV') {
    setEyeView(P, FORMS[P.form], !P.fp);
    if (!P.fp) input.releaseLook();
  }
  if (code === 'KeyE' && near && !dialog.open) near.use();
}

let first = true,
  last = 0;
function advanceWorld(dt) {
  time += dt;
  showObjects(time, P.pos);
  lumen.update(dt, time, homeOfLumen(), P.pos);
  colony.update(dt, time);
  casework.update(dt, time);
  updateParts(dt);
  W.updatePond(dt, time, P);
  koi.update(dt);
  for (const f of W.tickers) f(dt, time);
  if (!isPlaying()) continuation.update(dt, time);
  if (phase !== target) {
    if (story.book && !P.resting) {
      // Advance across a new day in order without scrubbing the sun backwards.
      const step = dt * 0.69;
      const remaining = (target - phase + 6) % 6;
      phase = remaining <= step ? target : (phase + step) % 6;
      setDaylight(phase);
    } else {
      const delta = dt / (target === 5 ? 1.12 : target === 4 ? 3.024 : target === 2 ? 5.1 : 15.9);
      setDaylight((phase += clamp(target - phase, -delta, delta)));
    }
    if (phase === 5 && P.resting) wakeUp();
  }
}
const carrier = () => annexFloor()?.lift ?? W.laundry;
const fullView = new T.PerspectiveCamera();
let closeUp = false;
function view(dt) {
  const presenting = story.chapter === 4 && flags.climb && at(S.stage, 4.2) && (flags.stage || dialog.options);
  const portrait = carrier()?.frame(P) ?? casework.frame ?? continuation.active?.frame;
  const framing = !!(presenting || koi.watching || portrait);
  if (framing !== closeUp) cutFrom(framing ? camera : fullView);
  closeUp = framing;
  // Blend on a copy. Close-up shots must never change the user's selected
  // field of view, orbit distance, or first-person camera on return.
  if (!framing && !inCameraMove()) return camera;
  fullView.copy(camera, false);
  if (koi.watching) W.leaves.frame(fullView);
  if (portrait) {
    fullView.position.copy(portrait.eye);
    fullView.lookAt(portrait.focus);
    fullView.fov = portrait.fov ?? (fullView.aspect < 0.96 ? 58 : 45);
    if (portrait.wide && !P.fp) {
      // Reading paper just above a floor on a 16-bit depth buffer.
      fullView.near = 0.23;
      P.bodies[P.form].group.visible = true;
    }
    fullView.updateProjectionMatrix();
  }
  // Macro shots look through the animal’s eyes. A shoulder or ear mustn’t
  // occlude the subject when the player approaches it from the far side.
  if (portrait?.detail) P.bodies[P.form].group.visible = false;
  if (presenting) {
    fullView.position.set(-18.23, 1.41, 40.5);
    fullView.lookAt(-24.7, 1.392, 40.5);
    fullView.fov = Math.min(117, (360 / Math.PI) * Math.atan(Math.max(0.46, 0.61 / fullView.aspect)));
    fullView.updateProjectionMatrix();
    P.bodies.cat.eyeView(false);
    P.bodies.cat.group.visible = true;
  }
  easeView(fullView, dt);
  fullView.updateMatrixWorld();
  return fullView;
}
// Count active play, not time on the pause screen or an abandoned tab.
let lastInput = performance.now();
for (const ev of ['pointerdown', 'pointermove', 'keydown', 'wheel'])
  addEventListener(
    ev,
    () => {
      lastInput = performance.now();
    },
    { passive: true },
  );
// Mobile browsers may suspend a hidden page without a pagehide event.
function preserve() {
  if (!first && !title?.visible && story.writing) checkpoint();
}
const graphicsPaused = watchGraphics(renderer, preserve);
addEventListener('pagehide', preserve);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) preserve();
});
let preview = null,
  title;
function tick(dt, render = true) {
  if (preview?.open) return;
  if (
    !first &&
    !paused() &&
    !document.hidden &&
    !eventPaused() &&
    !cam.device?.paused &&
    (performance.now() - lastInput < 90000 || P.speed > 0.1 || isPlaying())
  )
    story.seconds += dt;
  if (isPlaying()) {
    playGames(dt, render, advanceWorld);
    return;
  }
  const axes = input.read(dt);
  if (isPlaying()) return playGames(dt, render, advanceWorld);
  ambience(P.pos, cam.yaw, W, buildings, paused() || dialog.open || passage.on);
  if (paused()) return;
  if (passage.on) {
    time += dt;
    const room = passage.tick(dt, axes, phase);
    near = passage.action;
    hud(dt, time, travel, phase);
    if (render) {
      if (room) renderer.render(room.stage, room.lens);
      else {
        positionLights(first ? 1 : dt, P.pos, camera.position);
        cullDetails(camera.position, camera);
        renderer.render(scene, camera);
      }
      if (first) {
        first = false;
        document.body.classList.add('play');
      }
    }
    return;
  }
  if (P.resting && Math.hypot(axes.x, axes.z) > 0.106) wakeUp();
  if (P.kick > 0 || dialog.open || story.ending || (route.task && flags[route.task.id])) stopWalk();
  let landed = false;
  const passenger = carrier()?.before(P, dt, () => {
    landed = true;
  });
  if (cam.device) cam.device.move(axes, dt);
  else if (!passenger) followPath(axes, dt);
  travel += updatePlayer(
    dt,
    axes,
    !!passenger || !!cam.device || dialog.open || (flags.stage && story.ending),
    swapped,
  );
  if (P.kick > 0 && P.resting) wakeUp();
  const visit = continuation.indoor ? annexFloor()?.visit : (story.book ?? story);
  if (
    visit &&
    !carrier()?.riding &&
    P.onGround &&
    !P.swimming &&
    !P.inWater &&
    !P.hot &&
    !P.busy &&
    !P.kick &&
    !dialog.open
  ) {
    const p = P.pos;
    const last = visit.landing;
    const rat = Number(P.form === 'rat');
    const pitch = P.fp ? cam.shoulderPitch : cam.pitch;
    if (
      !last
        ? rat || distance(...S.start) > 0.028
        : Math.hypot(last[0] - p.x, last[1] - p.y, last[2] - p.z) > 0.028 ||
          last[3] !== rat ||
          Math.abs(last[6] - pitch) > 0.06 ||
          Math.cos(last[5] - cam.yaw) < 0.99
    ) {
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      visit.landing = [p.x, p.y, p.z, rat, wrap(P.yaw), wrap(cam.yaw), pitch].map((a) => +a.toFixed(4));
    }
  }
  if (landed) save();
  advanceWorld(dt);
  findAction(dt);
  updateIgnition(dt);
  updateQuest(dt);
  near?.highlight?.(time);
  prompt(near?.label, near?.flight);
  const eye = view(dt);
  positionLights(first ? 1 : dt, P.pos, eye.position);
  if (local && window.__shot) {
    camera.position.set(...window.__shot.slice(0, 3));
    camera.lookAt(...window.__shot.slice(3, 6));
  }
  hud(dt, time, travel, phase);
  if (!render) return;
  cullDetails(eye.position, eye);
  renderer.render(scene, eye);
  if (first) {
    first = false;
    document.body.classList.add('play');
  }
}
function frame(now) {
  const dt = clamp((now - last) / 1000, 0.0001, 0.103);
  last = now;
  if (!graphicsPaused() && !document.hidden) {
    if (title?.visible) title.frame(dt);
    else {
      if (!paused()) adaptQuality(dt);
      tick(dt);
    }
  }
  requestAnimationFrame(frame);
}
function exposeGame() {
  if (local) {
    window.__game = {
      P,
      W,
      continuation,
      passage,
      flags,
      inv,
      cam,
      colliders,
      dialog,
      story,
      currentEvent,
      action,
      reset,
      travel: () => travel,
      transform,
      say,
      get questIdx() {
        return story.chapter;
      },
      get near() {
        return near?.label;
      },
      get goal() {
        return tracked();
      },
      startQuest: (i) => chapterState(i, true),
      setSky: (v) => setDaylight((phase = v)),
      set sky(v) {
        target = v;
      },
      step(n, dt = 1 / 60, render = true) {
        for (let i = 0; i < n; i++) tick(dt, render && i === n - 1);
      },
    };
  }
}
function enterGame(same, fresh, buttons) {
  input.clear();
  input.acceptPad(buttons);
  if (!same) {
    home(false);
    chapterState(story.chapter, true);
    if (!continuation.indoor) {
      resumePerch((story.book ?? story).landing);
      passage.restore(story.burrow);
    }
    if (!story.writing) toast('Temporary session', 'Export a save file before closing this tab.', 4);
    else if (!fresh && !devMode)
      toast(
        current()?.title || continuation.title || 'Free roam',
        'Resumed file ' + (story.slot + 1) + ' · ' + (listSaves()[story.slot].name || 'Lighthaven'),
        2.55,
      );
  }
  lastInput = last = performance.now();
  tick(0.016);
  exposeGame();
}
async function boot() {
  input = controls(
    P,
    cam,
    (code) => {
      if (!first && !title?.visible) action(code);
    },
    () => !first && !title?.visible && !paused() && !dialog.open && !isPlaying() && !P.mouse,
    (x, z) => {
      if (P.resting) wakeUp();
      if (!cam.device && !carrier()?.riding) walkTo(x, z);
    },
  );
  await loadAssets(assetsReady);
  await buildStep(82, 'Building the campus');
  buildWorld();
  setupSceneryContact(W);
  await buildStep(87, 'Lighting the courtyard');
  batchCampus(W);
  shadeCampus();
  makeFxTextures();
  await buildStep(91, 'Waking the cat');
  setupPlayer();
  passage = makePassage(input);
  setupStory();
  resetPlayer();
  if (!devMode)
    title = titleMenu(enterGame, () => {
      input.clear();
      stopWalk();
      silencePurr();
    });
  setupHUD(
    () => {
      continuation.active?.goHome?.();
      home();
    },
    changedFile,
    mapWalk,
    title,
  );
  if (devMode) {
    const { developer } = await import('./dev.js');
    preview = developer({
      continuation,
      clear: input.clear,
      reset() {
        home(false);
        chapterState(story.chapter, true);
      },
      light(value) {
        if (story.book) story.book.phase = value;
        setDaylight((target = phase = value));
        save();
      },
      draw() {
        tick(0.016);
      },
    });
  }
  setupGames({
    clear: input.clear,
    player: P,
    flags,
    suspend() {
      stopWalk();
      stopIgnition();
      if (P.resting) wakeUp();
    },
    restore: afterRound,
    won: eventWon,
    songPlayed,
    checkpoint: (id) => complete(id, false),
  });
  await buildStep(95, 'Drawing the first frame');
  if (devMode) {
    restore();
    enterGame(false, false, []);
    preview?.start();
  } else {
    // Compile the campus before offering Play. No tick, quest, or autosave
    // runs behind the title screen.
    setDaylight(0);
    positionLights(1, P.pos, camera.position);
    cullDetails(camera.position, camera);
    renderer.render(scene, camera);
    await buildStep(99, 'Opening the gates');
    title.show();
  }
  finishLoading();
  last = performance.now();
  requestAnimationFrame(frame);
}
await boot();

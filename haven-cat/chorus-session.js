// Only while seated, the normal movement keys belong to the instrument.
// The animal, furniture, music and other players all stay in the same room.
import { cam } from './camera.js';
import { camera } from './engine.js';
import { laneIndex, badges, paints, touchButton } from './events/stage.js';
import { rig } from './chorus-instruments.js';
import { makeStrings } from './chorus-strings.js';
import { take } from './chorus-take.js';
import { roundSession } from './chorus-round.js';
const { min, max } = Math;
const symbols = ['◆', '●', '▲', '■'];
const gamepad = ['Space', 'KeyE', 'KeyF', 'KeyT'];
const retreat = ['KeyM', 'KeyP', 'KeyN', 'KeyB'];
const now = () => performance.now() / 1000;
const latency = (e) => Math.max(0, min(0.069, (performance.now() - e.timeStamp) / 1000));

export function sit(ctx, part, spec, sound, report) {
  const { sculpt, node } = part;
  const player = ctx.P;
  const loop = !!spec.loop;
  const free = spec.song === undefined;
  const run = loop
    ? roundSession(spec)
    : free
      ? null
      : take(spec.song, spec.phrase, spec.replay ? 0 : spec.kept, spec.repair, spec.question);
  const label = free ? spec.title : run.song.title;
  const panel = document.createElement('section');
  panel.id = 'backRow';
  panel.classList.toggle('free', free);
  panel.setAttribute('aria-label', label);
  panel.innerHTML =
    '<canvas aria-hidden="true"></canvas>' +
    '<div class="br-heading"><strong></strong><span aria-live="polite"></span></div>' +
    '<div class="br-actions">' +
    '<button type="button" class="br-pause" aria-label="Pause"><kbd>Space</kbd><span>Pause</span><i aria-hidden="true"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></i></button>' +
    '<button type="button" class="br-quit" aria-label="Step away"><kbd>Esc</kbd><span>Step away</span><i aria-hidden="true">×</i></button></div>' +
    '<div class="br-keys"></div>' +
    '<div class="br-tools"><button type="button">Undo<small>⌫</small></button><button type="button">Listen<small>Space</small></button><button type="button"><span></span><small>Enter</small></button></div>' +
    '<div class="br-rest" hidden role="dialog" aria-label="Paused" aria-modal="true"><strong>Paused</strong><div>' +
    '<button type="button" class="br-return">Come back in</button><button type="button" class="br-leave">Step away</button></div></div>';
  document.body.append(panel);
  const el = (q) => panel.querySelector(q);
  const tools = el('.br-tools');
  const [erase, listen, accept] = tools.children;
  const header = el('.br-heading span');
  const art = makeStrings(el('canvas'));
  const rest = el('.br-rest');
  const back = el('.br-return'),
    quit = el('.br-leave'),
    pauseButton = el('.br-pause');
  pauseButton.title = free ? 'Pause' : 'Pause (Space)';
  // Space still auditions or clears a phrase at the composing treads.
  el('.br-pause kbd').hidden = free;
  const playing = [el('.br-actions'), el('.br-keys'), tools];
  const buttons = [];
  const hands = new Map();
  const voice = spec.voice ?? run?.song.voice ?? 'rose';
  let view,
    pitchTime = 0,
    played = -1,
    attempt = '',
    paused = false,
    over = false;

  const inputs = new AbortController();
  const on = (target, event, fn, options = {}) =>
    target.addEventListener(event, fn, { ...options, signal: inputs.signal });
  const hint = (s) => {
    if (header.textContent !== s) header.textContent = s;
  };
  const measure = () => (view = rig(node.at, camera, free));
  const track = run ? sound.open(run, spec.reply) : null;
  if (!run) sound.warm();
  if (loop) listen.firstChild.data = 'Clear';
  document.body.classList.add('with-band');
  const oldFocus = document.activeElement;
  oldFocus?.blur?.();
  ctx.clear();
  tools.hidden = !free;
  el('.br-heading strong').textContent = label;
  el('.br-tools span').textContent = spec.keep ?? 'Keep';
  hint(loop ? 'Play anywhere in the round' : free ? spec.subtitle : run.song.pulse);
  sculpt.perform(player);

  function controls() {
    if (loop) {
      erase.disabled = !run.changed;
      listen.disabled = !run.line;
      accept.disabled = !run.changed;
    } else if (free) {
      erase.disabled = !attempt;
      listen.disabled = !attempt;
      accept.disabled = attempt.length !== (spec.length ?? 8);
    }
  }
  function hush() {
    pitchTime = 0;
    played = -1;
    sound.hush();
  }
  function playPhrase() {
    if (paused || over) return;
    if (loop) {
      run.wipe();
      controls();
      return;
    }
    if (!attempt) return;
    hush();
    pitchTime = now() + 0.002;
    sound.listen(attempt, voice, spec.scale, 0.349);
  }
  function backspace() {
    if (!free || paused || over) return;
    if (loop) {
      run.undo();
      controls();
      return;
    }
    hush();
    attempt = attempt.slice(0, -1);
    controls();
  }
  function release(id) {
    const cur = hands.get(id);
    if (!cur) return;
    hands.delete(id);
    const { lane, stop, long } = cur;
    if (Array.from(hands.values()).some((hand) => hand.lane === lane)) return;
    if (long) stop();
    run?.up?.(lane, track.time());
    buttons[lane].classList.remove('down');
    sculpt.release(lane);
  }
  function lift() {
    for (const id of hands.keys()) release(id);
  }
  function leave(outcome) {
    if (over) return;
    over = true;
    lift();
    track?.stop();
    sound.hush();
    sculpt.perform(null);
    player.group.position.copy(player.pos);
    player.group.rotation.set(0, player.yaw, 0, 'YXZ');
    player.bodies[player.form].eyeView(!!player.fp, true);
    inputs.abort();

    panel.remove();
    document.body.classList.remove('with-band');
    if (cam.device === device) cam.device = null;
    ctx.clear();
    report(outcome);
  }
  function confirm() {
    if (!free || paused || over || accept.disabled) return;
    leave({ played: loop ? run.line : attempt });
  }
  function pause() {
    if (over || paused) return;
    paused = true;
    rest.hidden = false;
    for (const part of playing) part.inert = true;
    back.focus({ preventScroll: true });
    // A blur can swallow pointerup and keyup. Leave the band holding
    // already struck long notes, clearing the hands for fresh input.
    for (const [id, hand] of [...hands]) {
      if (!hand.long) release(id);
      else {
        hands.delete(id);
        hand.pad = true;
        hands.set(Symbol(), hand);
      }
    }
    if (track) track.pause();
    else hush();
  }
  function resume() {
    if (over || !paused) return;
    paused = false;
    rest.hidden = true;
    for (const part of playing) part.inert = false;
    if (!track) return;
    const delay = track.resume();
    // Blur stops every source. Bring a held bow back with the band using
    // just the part of the note left at the instant of interruption.
    for (const hand of hands.values()) {
      const left = hand.expires - track.time();
      if (left > 0.071) hand.stop = sound.strike(voice, hand.pitch, hand.lane, 0.58, delay, left);
    }
  }
  function press(id, lane, delay = 0, pad = false) {
    if (over || lane < 0 || paused || hands.has(id)) return;
    if (!free && track.pickup > run.tolerance) return;
    if (free && !loop && attempt.length === (spec.length ?? 8)) return;
    for (const [old, cur] of hands) if (cur.lane === lane) release(old);
    const time = track && track.time() - delay;
    let hit;
    if (loop) {
      hit = run.down(lane, time);
      controls();
    } else if (free) {
      if (pitchTime) hush();
      attempt += lane;
      hit = { pitch: (spec.scale ?? [62, 66, 69, 71])[lane], value: 1 };
      controls();
    } else hit = run.down(lane, time);
    const stop = sound.strike(voice, hit.pitch, lane, hit.error ? 0.399 : 0.819, 0, hit.length);
    sculpt.announce(lane, true);
    sculpt.keys[lane].just = !hit.error;
    buttons[lane].classList.add('down');
    hands.set(id, {
      lane,
      stop,
      pitch: hit.pitch,
      long: hit.length > 0,
      pad,
      expires: (time ?? now()) + (hit.length || 0.128) + 0.017,
    });
  }
  function keydown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const lane = laneIndex(e.code);
    if (retreat.includes(e.code)) return;
    if (paused && ['Tab', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      (document.activeElement === back ? quit : back).focus({ preventScroll: true });
      return;
    }
    if (e.code === 'Tab') return;
    const onButton = e.target?.matches?.('button') && panel.contains(e.target);
    if (onButton && (e.code === 'Enter' || e.code === 'Space')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') return leave();
    if (paused) {
      if (['Pause', 'Enter', 'Space', 'KeyE'].includes(e.code)) resume();
      return;
    }
    if (e.code === 'Pause' || (!free && e.code === 'Space')) return pause();
    if (lane >= 0) return press(e.code, lane, latency(e));
    if (free) {
      if (e.code === 'Backspace') backspace();
      if (e.code === 'Space') playPhrase();
      if (e.code === 'Enter') confirm();
    }
  }
  function keyup(e) {
    if (paused) return;
    release(e.code);
  }
  function finger(e) {
    if (e.button > 0 || e.target.closest('.br-tools,.br-actions,.br-rest')) return;
    if (paused) return;
    const button = e.target.closest('.br-keys button');
    let lane;
    if (button) lane = buttons.indexOf(button);
    else {
      if (e.clientY < view.line - min(0.095 * innerHeight, 62)) return;
      const half = view.span * 0.5;
      if (Math.abs(e.clientX - innerWidth * 0.5) > half + 17) return;
      lane = min(3, max(0, Math.floor(2 + (2 * (e.clientX - innerWidth * 0.5)) / half)));
    }
    if (lane === undefined || lane < 0) return;
    e.preventDefault();
    panel.setPointerCapture(e.pointerId);
    press(e.pointerId, lane, latency(e));
  }
  function finishFinger(e) {
    if (!paused) release(e.pointerId);
  }
  const device = {
    get paused() {
      return paused;
    },
    move(axes) {
      axes.x = axes.z = 0;
    },
    drag() {},
    clear() {
      leave();
    },
    key(code) {
      if (retreat.includes(code)) {
        leave();
        return false;
      }
      const lane = gamepad.indexOf(code);
      if (code === 'Escape') leave();
      else if (paused) resume();
      else if (lane >= 0) press('pad' + lane, lane, 0, true);
      else if (free && code === 'KeyG') confirm();
      else if (free && code === 'KeyV') backspace();
      return true;
    },
  };
  function init() {
    for (let lane = 0; lane < 4; lane++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--a', paints[lane]);
      b.setAttribute('aria-label', 'Tread ' + badges[lane]);
      b.innerHTML = '<span aria-hidden="true">' + symbols[lane] + '</span>' + badges[lane];
      el('.br-keys').append(b);
      buttons.push(b);
      // Keyboard activation by a focused button, including switch access.
      on(b, 'click', (e) => {
        if (!e.detail) press('button' + lane, lane, 0, true);
        b.blur();
      });
    }
    on(window, 'keydown', keydown, { capture: true });
    on(window, 'keyup', keyup, { capture: true });
    on(window, 'blur', pause);
    on(document, 'visibilitychange', () => {
      if (document.hidden) pause();
    });
    on(panel, 'pointerdown', finger);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) on(panel, event, finishFinger);
    for (const b of [el('.br-quit'), pauseButton, back, quit, erase, listen, accept])
      touchButton(b, inputs.signal);
    on(el('.br-quit'), 'click', () => leave());
    on(pauseButton, 'click', pause);
    on(back, 'click', resume);
    on(quit, 'click', () => leave());
    for (const [b, fn] of [
      [erase, backspace],
      [listen, playPhrase],
      [accept, confirm],
    ])
      on(b, 'click', () => {
        b.blur();
        fn();
      });
    on(window, 'resize', measure);
    measure();
    controls();
    cam.device = device;
  }
  init();
  return {
    get frame() {
      return view;
    },
    get paused() {
      return paused;
    },
    clear: device.clear,
    update() {
      if (over || paused) return 0;
      const wall = now();
      const time = track?.tick() ?? wall;
      for (const [id, hand] of hands) if (hand.pad && time >= hand.expires) release(id);
      if (loop) {
        if (track.waiting) hint('Tuning the strings…');
        else if (!run.line) hint('Play a note. It comes back in two bars.');
        else if (time < run.seconds * 8) hint('Play over a note to change it');
        else hint('Answering · ' + run.guest(time));
        if (!track.waiting) sculpt.echo(run.echo(time));
        art.round(view, run.pattern, run.index(time));
        return track.waiting ? 0 : Math.exp(-5 * ((time / run.seconds) % 1));
      }
      if (free) {
        if (pitchTime) {
          const listen = Math.floor((wall - pitchTime) / 0.349);
          if (listen >= attempt.length) {
            pitchTime = 0;
            played = -1;
          } else if (listen !== played && listen >= 0) {
            played = listen;
            sculpt.announce(+attempt[listen]);
          }
        }
        art.compose(view, spec, attempt, played);
        return 0;
      }
      if (time >= run.to) {
        leave(run.finish());
        return 0;
      }
      const ordinary = run.song.pulse;
      const bar = run.bar(time);
      const call = run.song.bars[bar].guest;
      const pulse = (time / run.seconds) % 1;
      if (track.waiting) hint('Tuning the strings…');
      else if (time < run.begin)
        hint(
          spec.repair
            ? 'Come in on the fifth beat'
            : spec.song === 6
              ? 'Hold the long notes to the tip'
              : spec.song === 1
                ? 'Her hollow notes first, then yours'
                : 'Play as each note meets the brass',
        );
      else if (call) hint('Her turn');
      else if (run.song.bars[bar].free) hint('Your phrase');
      else if (spec.song === 1) hint('Your turn');
      else hint(ordinary);
      art.draw(view, run, time, sculpt.keys, track.waiting, track.pickup);
      return track.waiting ? 0 : Math.exp(-5 * Math.max(0, pulse));
    },
  };
}

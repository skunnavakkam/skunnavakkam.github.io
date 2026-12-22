import { outings } from './quiet-state.js';
import { display, count } from './quiet-kit.js';

export function reconcile(stories, s) {
  const story = stories[s.index];
  if (!story) return;
  if (s.beat >= story.beats.length) {
    s.beat = 0;
    s.marks = 0;
    s.answer = '';
  }
  let scene = story.beats[s.beat](s);
  if (scene.retry != null) {
    move(s, scene.retry);
    scene = story.beats[s.beat](s);
  }
  const first = scene.items.find((def) => def.answer);
  if (!first || s.answer.length >= first.answer.length) s.answer = '';
  const of = scene.trail?.stops.length ?? scene.items.find((def) => def.of)?.of;
  if (!of || s.marks >= (1 << of) - 1) s.marks = 0;
}

export function nextStage(stories, s) {
  const story = stories[s.index];
  if (!story) return null;
  const stage = story.beats[s.beat]?.(s) ?? story.beats[0](s);
  if (stage.trail) stage.trail = { ...stage.trail, marks: s.marks };
  return stage;
}

function move(s, beat) {
  s.beat = beat;
  s.meeting = 0;
  s.marks = 0;
  s.answer = '';
}
// Apply a committed physical action exactly once. The caller saves before
// presenting dialogue, so changing files can never finish an old reply.
export function resolve(stories, s, def, form) {
  if (s.index >= outings) return {};
  const story = stories[s.index];
  const result = { lines: def.lines, feedback: def.feedback, wood: def.wood };
  if (def.alarm) {
    s.spotted = Math.min(999, s.spotted + 1);
    s.losses = Math.min(9999, s.losses + 1);
    if (def.back != null) {
      move(s, def.back);
      result.deploy = true;
    }
    return result;
  }
  if (def.noise || def.changed) {
    const k = def.noise ?? 'changed';
    s.habits[k] = Math.min(999, s.habits[k] + 1);
    return result;
  }
  if (def.signal) {
    s.answer += def.signal;
    if (s.answer.length < def.answer.length)
      return { wood: true, feedback: ['Your flags', display(s.answer), 1.93] };
    if (s.answer !== def.answer) {
      const answer = s.answer;
      s.answer = '';
      return { wood: true, feedback: [display(answer), def.reject ?? 'The answering flag stays down.', 3.34] };
    }
    s.answer = '';
    result.wood = true;
  }
  if (def.set)
    for (const [key, value] of Object.entries(def.set)) {
      if (value == null) delete s.decisions[key];
      else s.decisions[key] = value;
    }
  if (def.set?.bet) s.decisions.second = form === 'cat' ? 'gate' : 'moon';
  if (def.mark != null) {
    s.marks |= 1 << def.mark;
    result.deploy = true;
    if (count(s.marks) < def.of) {
      result.lines = def.partial;
      result.feedback = def.interim;
      return result;
    }
  }
  if (def.resetAnswer) {
    s.answer = '';
    return result;
  }
  if (def.step === 'stay') {
    result.deploy = !!def.set;
    return result;
  }
  if (def.quiet || def.behind) {
    s.habits[form] = Math.min(999, s.habits[form] + 1);
  }
  move(s, def.step ?? s.beat + 1);
  result.deploy = true;
  if (s.beat >= story.beats.length) {
    if (!s.spotted) s.clean |= 1 << s.index;
    s.spotted = 0;
    move(s, 0);
    s.index++;
    result.pay = s.index % 6 === 0 ? 8 : 0;
    result.finished = s.index === outings;
  }
  return result;
}

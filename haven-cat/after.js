// The original save keeps its ending. The questions that grow out of that
// ending share the same campus, clock and wallet, and can be followed in parallel.
import { THREE as T, scene, sfx } from './engine.js';
import { story, flags, pastDawn, save, journal } from './story.js';
import { skyWays } from './eaves.js';
import { bindings, readBook, names } from './after-state.js';
import { createThread as windows } from './windows.js';
import { sunBlind } from './sun-blind.js';

import { createThread as quiet } from './quiet.js';
import { createThread as letters } from './letters.js';
import { createThread as supper } from './supper.js';
import { createThread as fieldguide } from './fieldguide.js';
import { createThread as annex } from './annex.js';
import { createThread as chorus } from './chorus.js';
import { createThread as paper } from './paper.js';
import { createThread as orchard } from './orchard.js';
import { createThread as observatory } from './observatory.js';
import { createThread as shore } from './shore.js';
import { createThread as steps } from './steps.js';
const builders = {
  windows,
  quiet,
  steps,
  shore,
  observatory,
  orchard,
  paper,
  chorus,
  annex,
  fieldguide,
  supper,
  letters,
};
// Other residents introduce their own business at different points in
// the story. An invitation remains available after its first appearance.
// Finish the weather inquiry before the rescue, the first sky lessons
// before Sea Gate, and the inn correspondence before Saturday's outing.
const opens = {
  steps: 30,
  observatory: 35,
  shore: 62,
  orchard: 56,
  paper: 42,
  letters: 2,
  quiet: 4,
  annex: 8,
  fieldguide: 12,
  supper: 15,
  chorus: 40,
};
const available = (id) =>
  id === 'windows' || !!story.book?.routes?.[id] || (story.book?.routes.windows.episode ?? -1) >= opens[id];
// A saved visit keeps the room intact, but it can contain thousands of
// nodes. Three updates children of hidden objects by default. At the fixed
// story roots, only walk into visible branches, and refresh the full branch
// (including the transforms of newly revealed props) when it comes back.
class StoryLayer extends T.Group {
  updateMatrixWorld() {
    if (!this.visible) return;
    this.updateWorldMatrix(false, false);
    this.matrixWorldNeedsUpdate = false;
    for (const child of this.children) if (child.visible) child.updateMatrixWorld(true);
  }
}
export function afterDawn({ W, P, passage, clear, say, ask, toast, phase, light, sleep }) {
  const alive = new Map();
  const group = new StoryLayer();
  scene.add(group);
  const deck = skyWays(group, W);
  sunBlind(W, P, () => story.book?.routes?.windows);
  let active = null;
  const chosen = () => story.book?.focus ?? 'windows';
  const first = {
    title: 'The Open Window',
    tasks: [{ id: 'wake', title: 'Meet Lumen by the gazebo', at: [-3.22, 11.8], search: 2.65 }],
    notes: [
      'Someone has left a question on the board in Aumann Hall.',
      'At dawn a white feather drops out of a perfect blue sky.',
    ],
  };

  function refresh() {
    if (!group.visible) {
      journal.page = null;
      journal.routes = [];
      return;
    }
    const book = story.book;
    const focus = chosen();
    const page = book ? active.info() : first;
    const tasks = page.tasks.map((t) => ({ ...t, id: focus + '.' + t.id, search: t.search ?? 4.5 }));
    journal.page = { ...page, tasks, focus, name: names[focus] };
    if (!tasks.some((t) => t.id === story.selected)) story.selected = null;
    journal.routes = !book
      ? []
      : Object.keys(book.routes)
          .filter((id) => alive.has(id))
          .map((id) => {
            const info = id === focus ? page : alive.get(id).thread.info();
            if (id === 'windows' && focus !== 'windows') journal.page.predictions = info.predictions;
            return { id, name: names[id], title: info.title, complete: !!info.complete };
          });
    if (book) book.reminder = page.title;
  }
  function keep() {
    deck(story.book?.routes?.windows);
    if (group.visible && story.book)
      for (const id of Object.keys(builders)) {
        if (!available(id) || alive.get(id)?.area.visible) continue;
        if (!alive.has(id)) make(id);
        const part = alive.get(id);
        part.area.visible = true;
        part.thread.sync();
      }
    refresh();
    save();
  }
  function follow(name) {
    if (!group.visible || !alive.has(name) || !available(name)) return;
    clear();
    if (!story.book) {
      story.book = readBook({ landing: story.landing });
      const words = new Uint32Array(1);
      crypto.getRandomValues(words);
      story.book.routes.windows.seed = words[0] >>> 1 || 1;
      story.book.phase = phase();
    }
    const book = story.book;
    book.focus = name;
    book.routes[name] ??= bindings[name](alive.get(name).initial);
    story.selected = null;
    sync();
    save();
  }

  function make(id) {
    const area = new T.Group();
    area.name = names[id];
    // Rendering a remote location can hide the other threads without
    // changing which invitations and journal entries are available.
    const layer = new StoryLayer();
    group.add(layer);
    layer.add(area);
    const content = new StoryLayer();
    area.add(content);
    let initial = bindings[id]();
    const ctx = {
      W,
      P,
      flags,
      clear,
      sleep,
      say,
      ask,
      toast,
      group: content,
      get active() {
        return area.visible && group.visible && !!story.book && chosen() === id;
      },
      get awake() {
        return !!story.book?.routes?.[id];
      },
      get state() {
        return story.book?.routes?.[id] ?? initial;
      },
      get phase() {
        return phase();
      },
      get cash() {
        return story.wallet.cash;
      },
      get neighbours() {
        return journal.routes;
      },
      sun(k) {
        if (story.book && k >= 0 && k <= 5) {
          story.book.phase = k;
          light(k);
          save();
        }
      },
      save: keep,
      earn(n) {
        if (!Number.isSafeInteger(n) || n < 0) throw Error('Invalid reward');
        story.wallet.cash += n;
        keep();
      },
      spend(n) {
        if (!Number.isSafeInteger(n) || n < 0 || n > story.wallet.cash) return false;
        story.wallet.cash -= n;
        return true;
      },
      invalidate: refresh,
      follow: () => follow(id),
      leave: () => follow('windows'),
    };
    const thread = builders[id](ctx);
    alive.set(id, {
      layer,
      area,
      thread,
      get initial() {
        return initial;
      },
      reset() {
        initial = bindings[id]();
      },
    });
  }
  function sync() {
    group.visible = pastDawn();
    deck(group.visible ? story.book?.routes?.windows : null, true);
    if (group.visible)
      for (const id of Object.keys(builders)) {
        if (!alive.has(id) && available(id)) make(id);
      }
    active = group.visible ? alive.get(chosen()).thread : null;
    for (const [id, part] of alive) {
      part.area.visible = !!(group.visible && available(id));
      part.reset();
    }
    // Put away the previous location before the next one moves the animal.
    for (const { thread } of alive.values()) if (thread !== active) thread.sync();
    active?.sync();
    // Following another story from inside the wall may resume a visit
    // away from campus. Only one location can own the player's pose.
    if (active?.indoor?.()) {
      passage.clear();
      story.burrow = null;
    }
    refresh();
  }
  journal.follow = follow;
  function update(dt, t) {
    if (!active) return;
    deck.update(dt, t, story.book?.routes?.windows);
    const away = active.indoor?.();
    for (const { area, thread, layer } of alive.values()) {
      layer.visible = thread === active || !away;
      if (area.visible && layer.visible) thread.update(dt, t);
    }
  }
  function action(near) {
    if (!active) return near;
    if (!story.book) {
      if (Math.hypot(P.pos.x - W.spots.lumen[0], P.pos.z - W.spots.lumen[2]) < 1.68 && P.pos.y < 1.75)
        return {
          label: 'Talk to Lumen',
          use: () => {
            follow('windows');
            sfx.page();
            active.start();
          },
        };
      return near;
    }
    const primary = active.action() ?? W.laundry?.action(P, clear, ask);
    if (primary || active.indoor?.()) return primary;
    for (const { area, thread } of alive.values())
      if (area.visible && thread !== active) {
        const offer = thread.action();
        if (offer) return offer;
      }
    return near;
  }
  return {
    sync,
    update,
    action,
    get indoor() {
      return !!active?.indoor?.();
    },
    call: () => active?.call?.(),
    get title() {
      return journal.page?.title;
    },
    get active() {
      return active;
    },
    nap() {
      if (story.book) {
        story.book.phase = 5;
        save();
      }
    },
    get phase() {
      return story.book?.phase;
    },
  };
}

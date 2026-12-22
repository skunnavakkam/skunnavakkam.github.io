// Standalone editor fixture and campus return test. Run with GAME_URL
// pointing at a local build and a fresh disposable browser profile.
import assert from 'node:assert/strict';
import { launch, url, manualTime } from './browser.mjs';
import { scenes } from '../../static/haven-cat/dev-orchard.js';
import { chapters } from '../../static/haven-cat/orchard-state.js';

const expected = [
  'Anise',
  'Plover',
  'Hob',
  'Plover',
  'Anise',
  'Anise',
  'Anise',
  'Mica',
  'Mica',
  'Velvet',
  'Mica',
  'Plover',
  'Plover',
  'Anise',
  'Plover',
  'Velvet',
  'Mica',
  'Hob',
  'Anise',
  'Anise',
  'Plover',
  'Plover',
  'Mica',
  'Mica',
  'Mica',
  'Mica',
  'Velvet',
  'Anise',
  'Hob',
  'Anise',
  'Hob',
  'Mica',
  'Hob',
  'Hob',
  'Anise',
  'dry year',
];
assert.equal(scenes.length, chapters.length);
const b = await launch();
const errors = [];
try {
  const p = await b.newPage({ viewport: { width: 416, height: 827 }, hasTouch: true });
  p.on('pageerror', (err) => errors.push(String(err)));
  p.on('console', (entry) => {
    if (entry.type() === 'error') errors.push(entry.text().slice(0, 500));
  });
  await manualTime(p);
  await p.goto(url);
  await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
  await p.keyboard.press('KeyH');
  await p.keyboard.press('KeyH');
  await p.evaluate(async () => {
    const { P, story, flags, step, startQuest, continuation: cont } = __game;
    const { readBook } = await import('./after-state.js');
    const { annexFloor } = await import('./annex-space.js');
    const { renderer, colliders, floors } = await import('./engine.js');
    const { journal } = await import('./story.js');
    Object.assign(flags, {
      met: true,
      notice: true,
      paid: true,
      visit: true,
      stage: true,
      fire: true,
      climb: true,
      gavecheese1: true,
      gavecheese2: true,
      gavecheese3: true,
    });
    startQuest(5);
    story.book = readBook({ focus: 'windows', routes: { windows: { episode: 56 } } });
    cont.sync();
    const sizes = () => [colliders.length, floors.length];
    const baseline = sizes();
    window.enter = ({ data, render }) => {
      story.book = readBook({ focus: 'orchard', routes: { windows: { episode: 56 }, orchard: data } });
      cont.sync();
      step(6, 1 / 45, render);
      const a = annexFloor();
      const info = cont.active.info();
      return {
        id: a?.id,
        area: cont.indoor,
        step: story.book.routes.orchard.step,
        landing: [P.pos.x - (a?.left ?? 0), P.pos.z - (a?.top ?? 0), P.pos.y],
        form: P.form,
        label: __game.near,
        title: info.title,
        tasks: info.tasks.length,
        history: info.history?.length,
        completed: info.complete,
        stats: render
          ? [renderer.info.render.triangles, renderer.info.memory.geometries, renderer.info.memory.textures]
          : null,
      };
    };
    window.remember = () => {
      const a = annexFloor();
      if (!a) return false;
      const here = P.pos.clone();
      const form = P.form;
      const onHill = JSON.stringify(story.book.routes.orchard);
      journal.follow('windows');
      step(3, 1 / 45, false);
      if (cont.indoor || annexFloor() || P.pos.x > 40 || JSON.stringify(sizes()) !== JSON.stringify(baseline))
        throw Error('Hill did not leave ' + JSON.stringify({ baseline, after: sizes(), x: P.pos.x }));
      if (onHill !== JSON.stringify(story.book.routes.orchard)) throw Error('Switch changed the hill');
      journal.follow('orchard');
      step(3, 1 / 45, false);
      if (!cont.indoor || a.id !== annexFloor().id || form !== P.form || here.distanceTo(P.pos) > 0.151)
        throw Error('Bad return');
      return true;
    };
  }, null);
  for (let i = 0; i < scenes.length; i++) {
    const file = scenes[i];
    const shot = !!process.env.ORCHARD_SHOTS;
    const item = await p.evaluate(({ data, render }) => window.enter({ data, render }), {
      data: file.data,
      render: shot,
    });
    const faults = [];
    if (!item.area || item.id !== file.data.district) faults.push('location');
    if (item.step !== i || file.title !== item.title || item.history !== i) faults.push('chapter');
    if (i === 35 ? !item.completed || item.tasks !== 0 : item.completed || !item.tasks) faults.push('journal');
    const perch = file.data.perch;
    if (Math.hypot(...item.landing.map((x, j) => x - perch[j])) > 0.143) faults.push('landing');
    if (item.form !== (perch[5] ? 'rat' : 'cat')) faults.push('form');
    if (!item.label?.includes(expected[i])) faults.push('wrong interaction');
    console.log(i, item.title, item.label, shot ? item.stats : '', faults);
    if (faults.length) errors.push({ i, item, faults });
    if (shot) await p.screenshot({ path: 'mobile-' + i + '.jpg', quality: 90 });
    if ([6, 24, 35].includes(i)) assert(await p.evaluate(() => window.remember()));
  }
  assert.deepEqual(errors, []);
  // Real file selection, a browser refresh and a deliberate departure
  // exercise different paths through the host. Two landings on the very
  // same hill must still choose the new file's saved position and camera.
  const openFile = async (slot) => {
    await p.keyboard.press('KeyP');
    await p.locator('#filesPage [data-slot="' + slot + '"] button.sf-main').tap({ timeout: 9000 });
  };
  const record = (i) =>
    p.evaluate(async (data) => {
      const { flags, story, startQuest } = __game;
      if (story.chapter !== 5) {
        Object.assign(flags, {
          met: true,
          notice: true,
          paid: true,
          visit: true,
          stage: true,
          fire: true,
          climb: true,
          gavecheese1: true,
          gavecheese2: true,
          gavecheese3: true,
        });
        startQuest(5);
      }
      window.enter({ data, render: false });
      const { save } = await import('./story.js');
      save();
    }, scenes[i].data);
  const checkFile = async (slot, index, inside) => {
    const item = await p.evaluate(async () => {
      const { annexFloor } = await import('./annex-space.js');
      const { P, story, continuation: cont, step } = __game;
      step(9, 1 / 45, false);
      const a = annexFloor(),
        s = story.book?.routes?.orchard;
      return {
        inside: cont.indoor,
        chapter: s?.step,
        active: s?.away,
        slot: story.slot,
        d: a?.id,
        xyz: [P.pos.x - (a?.left ?? 0), P.pos.z - (a?.top ?? 0), P.pos.y],
        name: __game.near,
      };
    });
    assert.equal(item.slot, slot);
    assert.equal(item.chapter, index);
    assert.equal(!!item.inside, inside);
    assert.equal(!!item.active, inside);
    if (!inside) {
      assert.ok(item.xyz[0] < 50);
      return;
    }
    const { district, perch } = scenes[index].data;
    assert.equal(item.d, district);
    assert.ok(Math.hypot(...item.xyz.map((v, j) => v - perch[j])) < 0.18, JSON.stringify(item));
    assert.ok(item.name?.includes(expected[index]), JSON.stringify(item));
  };
  const reload = async () => {
    await p.reload();
    await p.waitForFunction(() => !!window.__game, null, { timeout: 60000 });
    await p.keyboard.press('KeyH');
    await p.keyboard.press('KeyH');
  };
  await record(33);
  await checkFile(0, 33, true);
  await openFile(1);
  await checkFile(1, undefined, false);
  await record(3);
  await checkFile(1, 3, true);
  await openFile(0);
  await checkFile(0, 33, true);
  await reload();
  await checkFile(0, 33, true);
  await p.keyboard.press('Escape');
  await p.locator('#helpTab').tap({ timeout: 9000 });
  await p.locator('#home').tap({ timeout: 9000 });
  await checkFile(0, 33, false);
  await reload();
  await checkFile(0, 33, false);
  await openFile(1);
  await checkFile(1, 3, true);
  assert.deepEqual(errors, []);
  console.log('All orchard scenes, live switches, real save slots, reload and courtyard return passed');
} finally {
  await b.close();
}

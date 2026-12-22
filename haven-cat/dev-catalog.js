import { courseIndex } from './dev-challenges.js';
import { chapters } from './story.js';
import { episodes } from './windows.js';
import { blockX, flatFloor } from './street-chart.js';
import { names } from './after-state.js';
import { records } from './dev-records.js';
import { scenes as paper, free as nightFair } from './dev-paper.js';
import { scenes as orchard } from './dev-orchard.js';
import { scenes as steps } from './dev-steps.js';
import { scenes as quiet } from './dev-quiet.js';
import { scenes as fieldguide } from './dev-fieldguide.js';
import { scenes as supper } from './dev-supper.js';
import { scenes as letters } from './dev-letters.js';
import { scenes as annex } from './dev-annex.js';
import { scenes as observatory } from './dev-observatory.js';
import { scenes as shore } from './dev-shore.js';
import { scenes as chorus } from './dev-chorus.js';

// The display index and URLs are one-based for chapters. Internal stage ids
// match the story script, so adding an alternate scene never renumbers them.
const origin = [
  [-3.852, 0, 10.859, 0.698, 'cat', 0.252],
  [2.175, 1.731, -1.861, 1.63],
  [-4.966, 0, 21.861, -0.083, 'rat', 0.182],
  [22.151, 0, 27.264, -0.898, 'rat', 0.198],
  [-22.305, 0, 40.306, -1.396, 'cat', 0.031],
];
const tasks = [
  ['rhythm', 'Paw & Ivory', 'Piano · Aumann Hall', [1.943, 0, 12.567, -1.722]],
  ['bowling', 'Ten Little Pins', 'Bowling · Eigenspace', [-17.238, 0, 1.245, -2.733]],
  ['echo', 'Room Service', 'Bells · Registration', [16.711, 0, 4.234, -2.948]],
  ['pantry', 'After Crumbs', 'Pantry · Bayes House', [0.15, 0, 37.312, -1.149, 'rat']],
  ['cups', 'Three Cups', 'Counter · Bayes House', [2.614, 0, 37.931, 0]],
  ['ribbon', 'Catch the Wind', 'Loose pages · Courtyard', [-3.914, 0, 8.118, -0.51]],
  ['breaker', 'Lights Out', 'Electrical panel · Garden deck', origin[2], 2],
  ['climb', 'The Climb', 'Stage rig · Rat Park', origin[4], 4],
  ['odds', 'Opening bets', 'Board · Aumann Hall', [3.201, 0, 17.068, 0.706], 0, { met: true }],
  ['leaves', 'Leaf race', 'Koi pond · Rose Garden', [4, 0, 41.95, 0]],
  ['flame', 'Light the terrace', 'Igniter · Fire tables', [20.551, 1.694, 37.407, 0.45], 3, { valve: true }],
];
const completion = [
  'met notice visit',
  'cheese1 cheese2 cheese3 gavecheese1 gavecheese2 gavecheese3 quorum',
  'relay paid single heater pair tested account',
  'valve fire',
  'climb stage',
];
function world(chapter = 5, extra = {}, book) {
  const flags = {};
  for (const row of completion.slice(0, chapter)) for (const key of row.split(' ')) flags[key] = true;
  return { chapter, flags: { ...flags, ...extra }, wallet: { cash: 250, bets: [] }, book };
}
const tours = [
  ['walls', 'Inside the inn walls', 'Courtyard · Loose brick', [-0.793, 0.01, 6.34, 1.535, 'cat', 0.168], 0],
  ['home', 'Courtyard', 'Afternoon · Free roam', null, 0],
  ['inn', 'Inn', 'Golden hour · Front gate', [24.576, 0, 4.664, -0.698], 1],
  ['landing', 'Guest floor', 'Golden hour · Inn rooms', [9.685, 3.158, 8.038, 0.001, 'cat', 0.152], 1.22],
  ['terrace', 'Fire tables', 'Twilight · Terrace', [16.114, 0, 35.1, -2.69], 2],
  ['gym', 'Gym', 'Afternoon · Eigenspace', [-15.411, 0, -0.624, -0.3], 0],
  ['koi', 'Fountain', 'Morning · Rose Garden', [4, 0, 41.83, 0], 5],
  ['roof', 'The roof walk', 'Sunset · Above Darwin', [-9.53, 8.562, 13.786, 1.551], 1],
  ['garret', 'School in the attic', 'Morning · Aumann Hall', [7.154, 6.246, 7.842, -2.683], 5],
  ['lift', 'Laundry lift', 'Sunset · Dormer', [4.026, 6.258, -3.861, 3.14], 1],
  ['sunrise', 'Gazebo', 'Dawn · Courtyard', [-3.741, 0, 7.566, 0.08], 4],
];
const visits = [
  ['linden', 'Linden Street', 'Afternoon · Street fair', [-15.059, 0.081, 31.863, Math.PI - 0.846], 0],
  ['post', 'The old post office', 'Morning · Linden Street', [-19.922, 0.081, 35.78, 0.37], 5],
  ['bakery', 'The Little Kettle', 'Afternoon · Linden Street', [-15.48, 0.081, 17.531, -2.328], 0],
  ['bookshop', 'Odd Volumes', 'Afternoon · Linden Street', [11.528, 0.081, 18.109, Math.PI], 0],
  ['flowers', 'Two Stems', 'Morning · Linden Street', [20.122, 0.081, 38.397, 0.028], 5],
  ['cage', 'Goods lift', 'Afternoon · The Lanterns', [24.307, 0.113, 11.949, -1.567], 0],
  ['escape', 'The fire escape', 'Sunset · The Lanterns', [9.42, flatFloor, 21.382, -0.351], 1],
  ['homeward', 'Tea at the top', 'Afternoon · The Lanterns', [9.618, flatFloor, 18.037, Math.PI - 0.012], 0],
];
const sides = { chorus, shore, observatory, steps, orchard, paper, annex, quiet, letters, fieldguide, supper };

// The histories share a lot of earlier evidence. Apply stored changes only
// up to the chosen moment. No later decisions enter the new rehearsal.
function historyState(rows, until) {
  const data = { decisions: {}, notes: [] };
  for (const row of rows) {
    const [episode, stage, , , , changes, notes, rest] = row;
    Object.assign(data, { episode, stage }, rest);
    for (const [k, v] of Object.entries(changes)) {
      if (v === null) delete data.decisions[k];
      else data.decisions[k] = v;
    }
    data.notes.push(...notes);
    if (row === until) break;
  }
  return data;
}
export const historyCount = records.length;
export function catalog(path = 0) {
  const rows = records[path] || records[0];
  const find = (e, s) => rows.find((r) => r[0] === e && r[1] === s);
  const groups = [],
    items = new Map();
  function group(key, title, list) {
    const g = { key, title, list, flatten: [] };
    for (const [i, s] of list.entries()) {
      s.number = i + 1;
      for (const frame of s.steps || [s]) {
        frame.group = g;
        frame.root = s;
        g.flatten.push(frame);
        items.set(frame.key, frame);
      }
    }
    groups.push(g);
  }
  const track = (focus, phase, data, windows) =>
    world(
      5,
      {},
      {
        focus,
        phase,
        routes: { windows: windows ?? { episode: episodes.length }, [focus]: data },
      },
    );
  const roaming = historyState(rows, rows.at(-1));
  roaming.trip = null;
  group('places', 'Free roam', [
    ...tours.map(([id, title, place, spot, phase]) => ({
      key: 'places/' + id,
      title,
      place,
      pose: spot?.e != null ? find(spot.e, spot.s)?.[4] : spot,
      file: () => track('windows', phase, roaming),
    })),
    ...nightFair.map((x) => ({ ...x, file: () => track('paper', 5, x.data, roaming) })),
    ...visits.map(([id, title, place, [x, y, z, yaw], phase]) => ({
      key: 'places/' + id,
      title,
      place,
      pose: [blockX + x, y, z, yaw, 'cat', 0.16],
      file: () =>
        track('windows', phase, {
          ...roaming,
          episode: episodes.length,
          stage: 0,
          decisions: { ...roaming.decisions, cageUp: false },
          work: {},
          trip: { perch: null },
        }),
    })),
  ]);
  const activities = tasks.map(([id, title, place, pose, chapter = 5, flags]) => ({
    key: 'play/' + id,
    title,
    place,
    pose,
    series: 'The blackout',
    file: () => world(chapter, flags),
  }));
  group(
    'opening',
    'The blackout',
    chapters.map(({ title, tasks }, i) => ({
      title,
      key: 'opening/' + (i + 1),
      place: tasks[0].title,
      pose: origin[i],
      file: () => world(i),
    })),
  );
  const story = episodes.map((ep, e) => {
    const steps = [];
    if (e === 0)
      steps.push({
        title: ep.title,
        place: 'Meet Lumen at dawn',
        key: 'windows/1/0',
        pose: origin[0],
        file: () => world(),
      });
    for (const row of rows) {
      if (row[0] !== e) continue;
      const [, s, phase, place, recorded, , , , wet, label] = row;
      // Look through the bedroom doorway at Ash as the reunion starts.
      let pose =
        (e === 48 && s === 0) || (e === 47 && s >= 5 && Math.abs(recorded?.[2] - 8.281) < 1.11)
          ? [949.627, flatFloor, 8.355, -2.682, 'cat', 0.186]
          : recorded;
      if (e === 50 && s === 1) pose = [959.57, flatFloor, 5.07, -1.666, 'cat', -0.14];
      if (e === 53 && s === 6) pose = [956.278, flatFloor, 14.643, -3.054, 'cat', -0.122];
      if (e === 45 && s === 5) pose = [949.717, 0.081, 32.68, 0.254, 'rat'];
      if (e === 27 && (s === 1 || s === 3)) pose = [-3.13, 0.124, 13.874, -0.021, 'cat'];
      steps.push({
        title: ep.title,
        place,
        pose,
        wet,
        label,
        key: 'windows/' + (e + 1) + '/' + s,
        file: () => track('windows', phase, historyState(rows, row)),
      });
    }
    const s = steps[0];
    if (!s) return null;
    s.series = ep.series;
    s.steps = steps;
    return s;
  });
  group('windows', names.windows, story.filter(Boolean));
  for (const [key, scenes] of Object.entries(sides)) {
    group(
      key,
      names[key],
      scenes.map(({ data, pose, phase, title, place }, i) => ({
        key: key + '/' + (i + 1),
        title,
        place: place || '',
        pose,
        file: () => track(key, phase ?? 5, data, roaming),
      })),
    );
  }
  // A few branches use an instrument absent from the selected history.
  // In Challenges those have a working take even on an alternate path.
  function alternate(source) {
    if (!source.startsWith('windows/')) return;
    const [, ch, scene] = source.split('/');
    const ep = episodes[ch - 1];
    if (!ep) return;
    for (const take of records) {
      const row = take.find(([e, s]) => e === ch - 1 && s === +scene);
      if (row)
        return {
          pose: row[4],
          wet: row[8],
          title: ep.title,
          place: row[3],
          label: row[9],
          root: ep,
          group: { key: 'windows', title: names.windows },
          file: () => track('windows', row[2], historyState(take, row)),
        };
    }
  }
  group('play', 'Challenges', activities.concat(courseIndex(items, alternate, names)));
  groups.splice(1, 0, groups.pop());
  return { groups, items };
}

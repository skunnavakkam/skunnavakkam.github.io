import { T, at, box, cyl, flat, stage, choice, PI, damp, max, randomOrder } from './stage.js';
import { clack, sfx } from '../sound.js';
const anchor = [-5.083, 0.011, 22.243];
const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
// Carve a spanning circuit before scrambling each rotary contact. Straight
// pieces have two orientations. The second circuit has branch points and
// dead-end bulbs too. A known solution always fits the mechanical stop.
const paths = [
  [0, 4, 8, 12, 13, 9, 5, 1, 2, 6, 10, 14, 15, 11, 7, 3],
  [0, 1, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11, 7, 6, 2, 3],
  [0, 4, 8, 12, 13, 14, 15, 11, 10, 9, 5, 1, 2, 6, 7, 3],
  [0, 1, 2, 3, 7, 6, 5, 4, 8, 12, 13, 9, 10, 14, 15, 11],
];
function network(n) {
  const nodes = Array.from({ length: n * n }, () => []);
  nodes[0].push(3);
  let end;
  const join = (i, j, d) => {
    nodes[i].push(d);
    nodes[j].push((d + 2) % 4);
  };
  if (n === 4) {
    const path = choice(paths);
    for (let i = 1; i < path.length; i++)
      join(path[i - 1], path[i], [-n, 1, n, -1].indexOf(path[i] - path[i - 1]));
    end = path.at(-1);
  } else {
    const frontier = [0];
    while (frontier.length) {
      const idx = Math.random() < 0.62 ? frontier.length - 1 : Math.floor(Math.random() * frontier.length);
      const i = frontier[idx];
      const next = randomOrder([0, 1, 2, 3]).find((d) => {
        const [dx, dy] = directions[d];
        const x = (i % n) + dx,
          y = Math.floor(i / n) + dy;
        return x >= 0 && y >= 0 && x < n && y < n && !nodes[y * n + x].length;
      });
      if (next == null) {
        frontier.splice(idx, 1);
        continue;
      }
      const [dx, dy] = directions[next],
        j = i + dx + n * dy;
      join(i, j, next);
      frontier.push(j);
    }
    end = n * choice([2, 3, 4]) + n - 1;
  }
  nodes[end].push(1);
  return { nodes, end };
}
function cabinet(g) {
  box(g, 0.269, 0.016, 0.231, flat(0x356163, { roughness: 0.61 }), 0, 0, 0);
  for (const n of [-1, 1]) {
    box(g, 0.265, 0.005, 0.007, flat(0xd9ad61), 0, 0.016, 0.11 * n);
    for (const m of [-1, 1]) cyl(g, 0.004, 0.005, 0.003, flat(0x323736), 0.122 * m, 0.016, 0.096 * n);
  }
}
export const breaker = {
  id: 'breaker',
  title: 'Lights Out',
  location: 'Under the deck',
  anchor,
  radius: 0.726,
  vertical: 0.176,
  prompt: 'Turn the contacts',
  form: 'rat',
  available: (f) => !!f.quorum && !f.paid,
  display(g) {
    cabinet(g);
    for (let i = 0; i < 4; i++) {
      box(g, 0.035, 0.009, 0.073, flat(0x2d3b3b), i * 0.048 - 0.073, 0.016, 0);
      box(
        g,
        0.033,
        0.012,
        0.027,
        flat(i === 2 ? 0xe25b29 : 0xf0d4a6),
        i * 0.048 - 0.073,
        0.024,
        i === 2 ? 0.022 : -0.022,
      );
    }
    const lamp = cyl(g, 0.008, 0.008, 0.009, flat(0xe19b43, { emissive: 0xec9e42 }), 0.108, 0.016, 0);
    return (t, f) => {
      lamp.visible = !!(f.paid || f.relay);
    };
  },
  create() {
    const a = stage(anchor, [0, 0.221, 0.011], [0, 0.02, 0], 1.154, 78);
    const g = a.group;
    cabinet(g);
    const gold = flat(0xffdaa1, { emissive: 0xffb842, emissiveIntensity: 1.242 });
    const copper = flat(0xb86f42, { emissive: 0x723313, emissiveIntensity: 0.58 });
    const plate = flat(0x234349),
      slot = flat(0x16282a),
      lamp = flat(0x8ee9c1, { emissive: 0x6ee6bb, emissiveIntensity: 1.16 });
    const tiles = Array.from({ length: 25 }, () => {
      const group = at(0, 0.018, 0, 0, g);
      const base = box(group, 0.934, 0.096, 0.934, plate, 0, 0, 0);
      const joint = at(0, 0.092, 0, 0, group);
      const wires = [cyl(joint, 0.119, 0.12, 0.061, copper, 0, 0, 0, 12)];
      const ends = [0, 1, 2, 3].map(() => {
        const arm = at(0, 0, 0, 0, joint);
        wires.push(box(arm, 0.132, 0.058, 0.514, copper, 0, 0, -0.25));
        return arm;
      });
      const nub = cyl(joint, 0.067, 0.08, 0.024, slot, 0, 0.062, 0, 10);
      return { group, wires, ends, base, joint, nub };
    });
    const source = box(g, 0.033, 0.005, 0.009, gold, -0.114, 0.021, 0);
    const sink = box(g, 0.033, 0.005, 0.009, copper, 0.114, 0.021, 0);
    const cursor = flat(0x45827f, { emissive: 0x1f535a });
    let n, span, end, selected, lit, moves, won, budget, second;
    const lamps = [0, 1].map((i) => cyl(g, 0.006, 0.006, 0.002, slot, -0.12, 0.021, 0.028 + 0.021 * i, 12));
    const center = (i) => span * (i - (n - 1) * 0.5);
    function connected(i, dir) {
      const tile = tiles[i];
      return tile.arms.some((d) => (d + tile.turns) % 4 === dir);
    }
    function trace() {
      const litTiles = new Set();
      const q = connected(0, 3) ? [0] : [];
      while (q.length) {
        const i = q.pop();
        if (litTiles.has(i)) continue;
        litTiles.add(i);
        for (let d = 0; d < 4; d++) {
          const [dx, dz] = directions[d],
            x = (i % n) + dx,
            z = Math.floor(i / n) + dz;
          if (x < 0 || x >= n || z < 0 || z >= n || !connected(i, d)) continue;
          const j = z * n + x;
          if (connected(j, (d + 2) % 4)) q.push(j);
        }
      }
      for (let i = 0; i < n * n; i++) {
        for (const wire of tiles[i].wires) wire.material = litTiles.has(i) ? gold : copper;
      }
      lit = litTiles.size;
      const solved = lit === n * n && connected(end, 1);
      sink.material = solved ? lamp : copper;
      if (solved) {
        won = 0.01;
        lamps[+second].material = lamp;
      }
    }
    function openCircuit(branches) {
      second = branches;
      n = second ? 5 : 4;
      span = 0.205 / n;
      selected = moves = won = 0;
      const tree = network(n);
      end = tree.end;
      source.position.z = center(0);
      sink.position.z = center(Math.floor(end / n));
      lamps[0].material = second ? lamp : slot;
      lamps[1].material = slot;
      budget = second ? 12 : 10;
      for (const [i, tile] of tiles.entries()) {
        tile.group.visible = i < n * n;
        if (!tile.group.visible) continue;
        tile.group.position.set(center(i % n), 0.018, center(Math.floor(i / n)));
        tile.group.scale.setScalar(span);
        tile.arms = tree.nodes[i];
        tile.ends.forEach((arm, u) => {
          arm.visible = u < tile.arms.length;
          if (arm.visible) arm.rotation.y = -PI * 0.5 * tile.arms[u];
        });
        tile.nub.scale.setScalar(tile.arms.length === 1 ? 1.43 : 0.64);
        const straight = tile.arms.length === 2 && Math.abs(tile.arms[0] - tile.arms[1]) === 2;
        const cycle = straight ? 2 : tile.arms.length === 4 ? 1 : 4;
        tile.turns = i === 0 ? 1 : Math.floor(Math.random() * cycle);
        budget += (cycle - tile.turns) % cycle;
        tile.joint.rotation.y = -PI * 0.5 * tile.turns;
      }
      trace();
      draw(0);
    }
    function begin(hard, api) {
      openCircuit(!!api?.record.relay);
    }
    function turn(i) {
      if (won || moves >= budget || i < 0 || i >= n * n) return;
      selected = i;
      tiles[i].turns++;
      moves++;
      const previous = lit;
      trace();
      clack(0.554, 'tin');
      if (lit > previous) sfx.move();
    }
    function draw(dt) {
      for (let i = 0; i < n * n; i++) {
        const p = tiles[i];
        p.base.material = i === selected ? cursor : plate;
        p.joint.rotation.y = damp(p.joint.rotation.y, -PI * 0.5 * p.turns, 21, dt);
      }
    }
    function show(api) {
      api.score(
        lit + ' / ' + n * n,
        'Lit',
        second ? 'Garden circuit' : 'Main relay',
        max(0, budget - moves) + ' turns left',
        1 - moves / budget,
      );
    }
    function tick(dt, api) {
      draw(dt);
      show(api);
      if (won) {
        won += dt;
        if (won > 0.74) {
          if (second) api.finish(lit, true);
          else {
            api.checkpoint('relay');
            sfx.power();
            openCircuit(true);
            show(api);
          }
        }
      } else if (moves >= budget) api.finish(lit, false);
    }
    return {
      ...a,
      begin,
      tick,
      preview(dt, api) {
        draw(dt);
        show(api);
      },
      press(c) {
        const d = Math.max(
          ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'].indexOf(c),
          ['KeyW', 'KeyD', 'KeyS', 'KeyA'].indexOf(c),
        );
        if (d >= 0) {
          const [dx, dz] = directions[d];
          const x = ((selected % n) + dx + n) % n,
            z = (Math.floor(selected / n) + dz + n) % n;
          selected = z * n + x;
        } else if (c === 'Space' || c === 'Enter') turn(selected);
      },
      tap(e) {
        const ray = new T.Raycaster();
        ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2 }, a.camera);
        const hit = ray.intersectObjects(
          tiles.slice(0, n * n).map((p) => p.base),
          false,
        )[0];
        if (hit) turn(tiles.findIndex((p) => p.base === hit.object));
      },
      get status() {
        return {
          n,
          lit,
          selected,
          end,
          moves,
          budget,
          won,
          tiles: tiles.slice(0, n * n).map((p) => p.arms.map((d) => (d + p.turns) % 4)),
        };
      },
    };
  },
};

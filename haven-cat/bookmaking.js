// Finch's ticket stands. Rehearse the order with the broker's counters.
// Only a signed personal prediction ever touches the player's purse.
import { field, site, resolve } from './chapters.js';
import { clack, sfx } from './sound.js';
import { THREE as T, canvasTex, box, cyl, mat, flat } from './engine.js';
import { mesh, at } from './details.js';

const inks = ['#185756', '#87382a', '#2f3a6b', '#663050', '#626021', '#623d27'];
const paper = new Map();
function print({ name, price, id }) {
  const key = name + '@' + price + '.' + id;
  if (!paper.has(key)) {
    const map = canvasTex(640, 312, (c) => {
      c.fillStyle = '#ffebbd';
      c.fillRect(0, 0, 640, 312);
      c.fillStyle = inks[id % 6];
      c.fillRect(8, 8, 624, 296);
      c.strokeStyle = '#f4d095';
      c.lineWidth = 3;
      c.strokeRect(21, 21, 598, 270);
      c.lineCap = 'round';
      c.setLineDash([10, 13]);
      c.beginPath();
      c.moveTo(427, 17);
      c.lineTo(427, 295);
      c.stroke();
      c.fillStyle = '#fff5dc';
      c.textAlign = 'center';
      c.font = 'bold 92px Georgia';
      c.fillText(name, 227, 148, 365);
      c.font = 'bold 44px Georgia';
      c.fillStyle = '#ffdb9e';
      c.fillText('LIGHTHAVEN', 225, 235, 353);
      c.font = 'bold 130px Georgia';
      c.fillText(price, 525, 177, 143);
      c.font = 'bold 36px Georgia';
      c.fillText('MANA', 525, 237);
    });
    paper.set(key, flat(0xffffff, { map, roughness: 0.89 }));
  }
  return paper.get(key);
}
export function counterTray(g) {
  const wood = mat('oak', 0x81452e);
  const copper = flat(0x944730, { metalness: 0.43, roughness: 0.26 });
  const gold = flat(0xf3c869, { metalness: 0.516, roughness: 0.24 });
  const baize = mat('wool', 0x22443d);
  box(g, 0.418, 0.03, 0.332, wood, 0, 0.002, 0, 0.4);
  box(g, 0.389, 0.004, 0.296, baize, 0, 0.032, 0, 0.2);
  for (const s of [-1, 1]) {
    box(g, 0.012, 0.025, 0.33, wood, s * 0.201, 0.032, 0, 0.414);
    cyl(g, 0.013, 0.013, 0.04, copper, s * 0.139, 0.036, -0.071);
  }
  const panel = at(0, 0.134, -0.091, -0.02, g);
  panel.rotation.x = -0.58;
  box(panel, 0.352, 0.181, 0.011, gold, 0, -0.091, 0);
  const label = mesh(panel, new T.PlaneGeometry(0.344, 0.17), baize, 0, 0, 0.0063);
  const tokens = [];
  for (let i = 0; i < 6; i++) {
    const chip = at(
      ((i % 3) - 1) * 0.109,
      0.039 + Math.floor(i / 3) * 0.022,
      0.085 - 0.019 * (i % 2) - Math.floor(i / 3) * 0.04,
      0,
      g,
    );
    cyl(chip, 0.047, 0.047, 0.017, copper, 0, 0, 0, 20);
    cyl(chip, 0.043, 0.043, 0.018, gold, 0, 0.001, 0, 20);
    cyl(chip, 0.031, 0.031, 0.004, copper, 0, 0.016, 0, 7);
    cyl(chip, 0.015, 0.015, 0.006, gold, 0, 0.017, 0, 4);
    tokens.push(chip);
  }
  let stamp;
  return (t, state) => {
    if (!state) return;
    if (state !== stamp) label.material = print((stamp = state));
    tokens.forEach((chip, i) => (chip.visible = i < state.count));
  };
}

export function trade({ title, outcomes, offers, desk, rule, works, fail, success, note, record }) {
  const count = (r, i) =>
    Math.min(offers[i][4], Math.max(0, Number.isInteger(r.w['count' + i]) ? r.w['count' + i] : 0));
  const get = (r) => offers.map((_, i) => count(r, i));
  function book(ns) {
    const spent = offers.reduce((sum, o, i) => sum + o[2] * ns[i], 0);
    const paid = outcomes.map((_, j) => offers.reduce((sum, o, i) => sum + o[3][j] * ns[i], 0));
    const margin = paid.map((v) => v - spent);
    return { ns, spent, paid, margin, low: Math.min(...margin), high: Math.max(...margin) };
  }
  const quote = (o) =>
    o[1] +
    ' costs ' +
    o[2] +
    ' · ' +
    o[3].flatMap((n, i) => (n ? ['pays ' + n + ' for ' + outcomes[i]] : [])).join(', ');
  const statement = ({ spent, paid }) =>
    'Cost ' + spent + '  ·  ' + outcomes.map((name, i) => name + ' pays ' + paid[i]).join('  ·  ');
  const stalls = offers.map(([pos, name, price, , limit, objective], i) =>
    site(
      pos,
      objective ?? (i === 0 ? title : null),
      (r) => {
        const n = count(r, i);
        return n === limit ? name + ' × ' + n + ' · Return all' : name + ' × ' + n + ' · Add for ' + price;
      },
      'tickets',
      null,
      null,
      { radius: 0.843, indicator: (r) => ({ name, id: i, count: count(r, i), price }) },
    ),
  );
  const [where, task, action, prop = 'book'] = desk;
  const condition = (ns, r) => works(book(ns), r);
  return {
    ...field(...stalls, site(where, task, action, prop, note, null)),
    need: 1,
    problem: {
      market: { get, condition, limits: offers.map((o) => o[4]) },
      notes(r) {
        const lines = [
          resolve(rule, r),
          'These are borrowed counters. Add a ticket with a paw. Another tap after the last one puts them all back.',
        ];
        for (const [i, o] of offers.entries())
          if (r.w.priced & (1 << i)) lines.push(count(r, i) + ' × ' + quote(o));
        if (r.w.priced) lines.push(statement(book(get(r))));
        return lines;
      },
      use(r, s) {
        const i = s.i;
        if (i < offers.length) {
          const o = offers[i];
          r.w.priced = (r.w.priced || 0) | (1 << i);
          const n = (r.w['count' + i] = (count(r, i) + 1) % (o[4] + 1));
          clack(0.94);
          r.save();
          r.tell(o[1] + ' × ' + n + '   ·   ' + book(get(r)).spent + ' spent', quote(o), 3.6);
          return;
        }
        const ns = get(r),
          now = book(ns);
        const speak = desk[4] || 'Finch';
        if (!condition(ns, r)) {
          r.w.tries = (r.w.tries || 0) + 1;
          r.save();
          return r.say([
            ['The account', statement(now)],
            [speak, fail(now, r)],
          ]);
        }
        if (record) r.d[record] = ns.join(',');
        sfx.ok();
        r.say(typeof success === 'function' ? success(now, r) : success, () => r.done(i), speak);
      },
    },
  };
}

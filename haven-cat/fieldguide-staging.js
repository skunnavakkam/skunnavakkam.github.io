// Small, lazily constructed actors. Every skin and colour belongs to this
// story. No material from the base campus is ever edited here.
import { group, workshop, smooth } from './fieldguide-studio.js';
import { hummingbird, moth, bee } from './fieldguide-flight.js';
import { caterpillar, lizard } from './fieldguide-creep.js';
import { specimen } from './fieldguide-herbs.js';
import { notebook } from './fieldguide-book.js';
import { book, bookAngle, range, min, max, sin } from './fieldguide-habitat.js';

const keepsake = {
  case: 4.22,
  hole: 5.42,
  litter: 5.73,
  loose: 5.51,
  prints: 4.36,
  frass: 3.521,
  dust: 3.19,
  eggs: 3.05,
  seed: 3.745,
};
const sizes = { bird: 0.31, pearl: 0.32, hawker: 0.29, bee: 0.115, burr: 0.23, black: 0.23, blue: 0.48 };
function pose(a, g, kind, templates) {
  switch (kind) {
    case 'bird':
      return hummingbird(a, g);
    case 'pearl':
      return moth(a, g, true);
    case 'hawker':
      return moth(a, g);
    case 'bee':
      return bee(a, g);
    case 'burr':
      return caterpillar(a, g);
    case 'black':
      return caterpillar(a, g, true);
    case 'blue':
      return lizard(a, g);
    case 'book':
      return notebook(a, g);
    default:
      return specimen(a, g, kind, templates);
  }
}
export function cast(ctx) {
  const root = group(ctx.group),
    a = workshop(),
    models = new Map(),
    templates = new Map(),
    glow = a.glimmer(root);
  let lit = [];
  function create(kind, key) {
    const hull = group(root),
      motion = pose(a, hull, kind, templates);
    hull.name = 'Field Guide • ' + key;
    const size = sizes[kind];
    const contact = size ? a.shadow(root, size * 0.91, size * 1.31) : null;
    const item = { kind, hull, motion, contact };
    models.set(key, item);
    return item;
  }
  function draw(p, t, id, kind, at, angle = at[3] || 0, settings = {}) {
    const dist = range(p, at);
    const reach = sizes[kind] ? 10.67 : (keepsake[kind] ?? 7.71);
    if (dist > (settings.range ?? reach)) return;
    const key = id + '/' + kind,
      item = models.get(key) ?? create(kind, key);
    const { hull, motion, contact } = item;
    if (id === 'Fennel') settings = { nick: true, ...settings };
    item.settings = settings;
    hull.position.set(at[0], at[2] ?? 0.015, at[1]);
    hull.rotation.set(settings.pitch || 0, angle, settings.roll || 0, 'YXZ');
    hull.scale.setScalar(settings.scale ?? 1);
    hull.visible = true;
    lit.push(item);
    if (contact) {
      const floor = settings.ground ?? 0.016,
        light = max(0, (at[2] || 0) - floor);
      contact.visible = light < 0.931 && floor >= 0;
      if (contact.visible) {
        contact.position.set(at[0] + 0.039 * light, floor + 0.0037, at[1] - 0.022 * light);
        contact.rotation.y = angle;
        contact.scale.setScalar((settings.scale ?? 1) * (0.84 + 0.87 * light));
        contact.material.opacity = 0.67 - 0.52 * smooth(light * 1.11);
      }
    }
    motion?.(t, settings);
  }
  function begin() {
    for (const { hull, contact } of lit) {
      hull.visible = false;
      if (contact) contact.visible = false;
    }
    lit = [];
    glow.visible = false;
  }
  function hold(t) {
    glow.visible = false;
    for (const { motion, settings } of lit) motion?.(t, settings);
  }
  function highlight(at, t, size = 0.24) {
    glow.visible = true;
    glow.position.set(at[0], at[2], at[1]);
    glow.scale.setScalar(min(0.53, size) * (0.97 + 0.07 * sin(3.41 * t)));
    glow.material.opacity = 0.271 + 0.071 * sin(t * 3.21);
  }
  return {
    draw,
    begin,
    hold,
    highlight,
    book(p, t, state, current) {
      draw(p, t, 'gate', 'book', book, bookAngle, {
        level:
          current.id === 'done' || current.id === 'end'
            ? 5
            : current.chapter === 24
              ? 4
              : current.act >= 1 || current.id === 'absence'
                ? 1
                : 0,
        byline: state.byline,
        site: state.site,
        word: state.word,
        print: state.print,
        ledger: current.id === 'absence' || current.id === 'paper',
      });
    },
    dispose() {
      root.removeFromParent();
      root.clear();
      models.clear();
      templates.clear();
      lit = [];
      a.dispose();
    },
  };
}

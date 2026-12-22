import { THREE as T, IMG, canvasTex, flat, mat } from './engine.js';
import { at, mesh } from './details.js';
import { width, height, half, end, size, negative, reflect } from './cantor-print.js';

const w = 1620,
  h = 938;
export const unit = 0.00036;
const paper = new T.PlaneGeometry(w, h);
const exposure = new T.PlaneGeometry(width, height);
const printStock = (color, map = null) => new T.MeshBasicMaterial({ color, map, toneMapped: false });
function board(g, geometry, paint, x = 0, y = 0, z = 0) {
  const obj = mesh(g, geometry, paint, x, -y, z);
  obj.receiveShadow = obj.castShadow = false;
  return obj;
}
function grain(c, w, h, amount) {
  const buf = c.getImageData(0, 0, w, h),
    data = buf.data;
  let seed = 117;
  for (let i = 0; i < data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const noise = (seed / 4294967296 - 0.5) * amount;
    data[i] += noise;
    data[i + 1] += noise;
    data[i + 2] += noise;
  }
  c.putImageData(buf, 0, 0);
}
function border(c, prior) {
  const gloss = c.createLinearGradient(0, 0, w, h);
  for (const [t, col] of [
    [0, '#e5c085'],
    [0.08, '#f2dfbd'],
    [0.32, '#fff0d4'],
    [0.68, '#f4e4c1'],
    [1, '#d2b88b'],
  ])
    gloss.addColorStop(t, col);
  c.fillStyle = gloss;
  c.fillRect(0, 0, w, h);
  c.strokeStyle = '#80512da1';
  c.lineWidth = 5;
  c.strokeRect(3, 3, w - 6, h - 6);
  c.fillStyle = '#301f1c';
  c.fillRect(49, 49, width + 10, height + 10);
  c.fillStyle = '#6a4530';
  c.font = 'italic 700 49px Alegreya,Georgia,serif';
  c.fillText('Cantor Cottage', 54, 899);
  c.textAlign = 'right';
  c.font = '700 29px Nunito,sans-serif';
  c.letterSpacing = '5px';
  c.fillText(prior ? 'Nº  16' : 'Nº  17', w - 55, 894);
  grain(c, w, h, 18);
}
function expose(c, frame, prior) {
  const raw = IMG.cantor_d;
  function halfPrint(alterations) {
    const offset = prior ? size * 2 : 0;
    c.drawImage(raw, offset, 0, size, size, -size, -size / 2, size, size);
    if (!alterations || prior) return;
    for (const { x, y, r } of frame.patches) {
      c.save();
      c.beginPath();
      c.arc(x - size, y - size / 2, r + 3, 0, Math.PI * 2);
      c.clip();
      c.drawImage(raw, size, 0, size, size, -size, -size / 2, size, size);
      c.restore();
    }
  }
  c.save();
  c.fillStyle = '#3f2824';
  c.fillRect(0, 0, width, height);
  c.translate(half + frame.shift, end);
  c.rotate(-Math.atan2(frame.sin, frame.cos));
  halfPrint(false);
  c.scale(-1, 1);
  halfPrint(true);
  c.restore();
  // Warm highlights, cool shadows, a little silvering at the corners.
  const film = c.createRadialGradient(half, end, 186, half, end, 828);
  film.addColorStop(0, '#ffcb700a');
  film.addColorStop(0.7, '#612b3024');
  film.addColorStop(1, '#2313207a');
  c.fillStyle = film;
  c.fillRect(0, 0, width, height);
  c.fillStyle = '#bc836a';
  c.globalCompositeOperation = 'color';
  c.globalAlpha = prior ? 0.82 : 0.385;
  c.fillRect(0, 0, width, height);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#37132f16';
  c.fillRect(0, 0, width, height);
  grain(c, width, height, 15);
}

// In photo coordinates (+x right, +y down), the pocket glass is hinged
// at two independently movable brass grips. Only four vertices move;
// their UVs sample the opposite side of the real print in the scene.
function overlay(root, texture) {
  const geometry = exposure.clone();
  const m = new T.MeshBasicMaterial({
    map: texture,
    toneMapped: false,
    transparent: true,
    depthWrite: false,
    opacity: 0.675,
    color: 0xd0eaff,
  });
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      #include <map_fragment>
      vec2 d=min(vMapUv,1.-vMapUv);
      diffuseColor.a*=smoothstep(-.001,.01,min(d.x,d.y));
    `,
    );
  };
  const mirror = board(root, geometry, m, 0, 0, 5);
  mirror.frustumCulled = false;
  const axle = at(0, 0, 8, 0, root);
  const brass = printStock(0xcb8c37),
    umber = printStock(0x50290f),
    gold = printStock(0xffdb82),
    jade = printStock(0x153844);
  for (const [x, d, paint] of [
    [0, 13, umber],
    [0, 8, brass],
    [-2, 2, gold],
  ]) {
    board(axle, new T.PlaneGeometry(d, height + 56), paint, x, 0, x ? 4 : d === 8 ? 3 : 2);
  }
  const ends = [-1, 1].map((s) => {
    const g = at(0, 0, 16, 0, root);
    for (const [r, z, paint] of [
      [41, 0, umber],
      [38, 1, brass],
      [34, 2, gold],
      [30, 3, jade],
    ])
      board(g, new T.CircleGeometry(r, 40), paint, 0, 0, z);
    for (let i = -1; i <= 1; i++) board(g, new T.PlaneGeometry(3, 20 - 4 * Math.abs(i)), gold, i * 9, 0, 4);
    return g;
  });
  function move(glass) {
    const { top, bottom, lifted } = glass;
    const pos = geometry.attributes.position,
      uv = geometry.attributes.uv;
    const corners = [
      [top, -end],
      [half, -end],
      [bottom, end],
      [half, end],
    ];
    corners.forEach(([x, y], i) => {
      pos.setXY(i, x, -y);
      const [u, v] = reflect(x, y, glass);
      uv.setXY(i, 0.5 + u / width, 0.5 - v / height);
    });
    uv.needsUpdate = pos.needsUpdate = true;
    mirror.visible = !lifted;
    axle.visible = !lifted;
    axle.position.x = (top + bottom) / 2;
    axle.rotation.z = Math.atan2(bottom - top, height);
    axle.scale.y = Math.hypot(height, bottom - top) / height;
    ends[0].position.set(top, end + 16, 16);
    ends[1].position.set(bottom, -end - 21, 16);
  }
  return move;
}

function ring(root, cursor = false) {
  const g = at(0, 0, cursor ? 30 : 24, 0, root);
  const ink = printStock(cursor ? 0xfff9c1 : 0xbf1e21);
  const cream = printStock(cursor ? 0x111514 : 0xfff0b3);
  const radius = cursor ? 20 : 49;
  for (const [w, z, m] of [
    [cursor ? 4 : 6, 0, cream],
    [cursor ? 2 : 3.5, 1, ink],
  ]) {
    board(g, new T.RingGeometry(radius - w, radius + w, 64), m, 0, 0, z);
  }
  if (cursor) {
    for (const i of [-1, 1]) {
      board(g, new T.PlaneGeometry(3, 13), ink, 0, i * 23, 2);
      board(g, new T.PlaneGeometry(13, 3), ink, i * 23, 0, 2);
    }
    board(g, new T.CircleGeometry(3, 10), ink, 0, 0, 3);
  } else {
    g.scale.y = 0.9;
    const tail = board(g, new T.PlaneGeometry(28, 6), ink, 29, -46, 3);
    tail.rotation.z = -0.41;
  }
  g.visible = false;
  return g;
}

// The enlargement on the floor and the original on the desk share one
// emulsion. Only the glass and grease-pencil marks are separate meshes.
const stocks = new Map();
function stockFor(prior) {
  if (!stocks.has(prior))
    stocks.set(prior, {
      backing: canvasTex(w, h, (c) => border(c, prior)),
      raw: canvasTex(width, height, () => {}),
      seed: null,
    });
  return stocks.get(prior);
}

function pencil(root) {
  const pen = at(863, -43, 5, 0, root);
  pen.rotation.z = -0.085;
  const ochre = flat(0xe8be83),
    gold = flat(0xe7b65c, { metalness: 0.28 });
  const lacquer = flat(0xaf211d, { roughness: 0.39, emissive: 0x510305, emissiveIntensity: 0.6 });
  const lead = flat(0x9c1509);
  // In the paper's scale this is a 16 cm red hexagonal pencil.
  for (const [a, b, h, y, paint] of [
    [15, 15, 358, 0, lacquer],
    [15.3, 15.3, 7, -171, gold],
    [15.3, 15.3, 3, -161, gold],
    [15, 15, 19, -188, lead],
    [4.5, 15, 45, 201.5, ochre],
    [0.7, 4.5, 19, 233.5, lead],
  ]) {
    const segment = board(pen, new T.CylinderGeometry(a, b, h, 6), paint, 0, -y, 0);
    segment.rotation.y = Math.PI / 6;
  }
  for (const [x, y, s] of [
    [0, 0, 9],
    [4, 12, 3],
    [-4, -12, 3],
  ]) {
    board(pen, new T.PlaneGeometry(s, s), printStock(0xe7be76), x, 101 + y, 14).rotation.z = Math.PI / 4;
  }
}

let shade;
function edge(root) {
  shade ??= canvasTex(512, 304, (c, w, h) => {
    c.fillStyle = '#170d0a';
    c.shadowColor = '#170d0a';
    c.shadowBlur = 12;
    c.fillRect(20, 17, w - 40, h - 34);
  });
  board(
    root,
    new T.PlaneGeometry(w + 132, h + 124),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
      opacity: 0.67,
      toneMapped: false,
    }),
    6,
    34,
    -10,
  );
}

export function printOn(g, kind) {
  const prior = kind === 'earlier';
  const full = kind === 'glass';
  const root = at(0, full ? 0.007 : 0.005, 0, 0, g);
  const u = full ? unit : 0.000194;
  root.scale.setScalar(u);
  root.rotation.x = -Math.PI / 2;
  // The emulsion is centred at the origin. The lower paper margin
  // extends a little further down to leave room for the print number.
  if (prior) {
    board(root, new T.BoxGeometry(w + 123, h + 123, 62), mat('oak', 0x734027), 0, 25, -35);
    board(root, new T.BoxGeometry(w + 84, h + 84, 50), flat(0xd0a550, { metalness: 0.38 }), 0, 25, -26);
  }
  board(root, new T.BoxGeometry(w, h, 8), flat(0xaf8c65), 0, 25, -4);
  if (full) {
    edge(root);
    pencil(root);
  }
  const stock = stockFor(prior),
    { raw, backing } = stock;
  board(root, paper, printStock(0xffffff, backing), 0, 25, 1);
  board(root, exposure, printStock(0xffffff, raw), 0, 0, 2);
  const tool = at(0, 0, 0, 0, root);
  const move = full ? overlay(tool, raw) : null;
  const marks = full ? Array.from({ length: 3 }, () => ring(tool)) : [];
  const cursor = full ? ring(tool, true) : null;
  const plate = {
    get seed() {
      return stock.seed;
    },
    source: raw.image,
    update(seed, glass) {
      if (this.seed !== seed) {
        const frame = negative(seed);
        expose(raw.image.getContext('2d'), frame, prior);
        raw.needsUpdate = true;
        stock.seed = seed;
      }
      if (glass) {
        move(glass);
        marks.forEach((o, i) => {
          const spot = glass.marks[i];
          o.visible = !!spot;
          if (!spot) return;
          o.rotation.z = [-0.29, 0.13, 0.35][i];
          o.position.set(spot[0], -spot[1], 24 + i);
        });
      }
    },
    cursor(x, y, show) {
      cursor.visible = show;
      cursor.position.set(x, -y, 30);
    },
  };
  g.parent.userData.plate = plate;
  return (_, seed) => {
    if (Number.isInteger(seed) && plate.seed !== seed) plate.update(seed);
  };
}

// Frame the photograph on the desk or by the sofa without displacing it.
export function contactView(r) {
  const { x, y, z } = r.here.point;
  const space = Math.min(1, (innerHeight - 180) / innerHeight);
  const span = Math.max(0.223 / Math.max(0.35, space), (0.397 * innerHeight) / innerWidth);
  const centre = z + span * 0.122;
  return {
    eye: new T.Vector3(x, y + 0.385, centre + 0.031),
    focus: new T.Vector3(x, y, centre),
    fov: (360 / Math.PI) * Math.atan(span / 0.77),
    detail: true,
  };
}

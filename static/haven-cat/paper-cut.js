// A little print shop. Each district bakes into a handful of vertex-coloured
// meshes. A turn of the scissors changes the grain on the next face. Printed
// tram boards, street signs and the little theatre all share sheets of type.
import { THREE as T, canvasTex } from './engine.js';
import { tau } from './paper-plan.js';
const { sin, cos, hypot, PI } = Math;
export const cream = 0xffe7b2,
  milk = 0xfff4d2,
  straw = 0xc98248,
  ochre = 0xfcb548,
  peach = 0xff955a,
  brick = 0xb83d31,
  vermilion = 0xf25332,
  orange = 0xfa761c,
  brown = 0x673c34,
  wine = 0x6e2430,
  ink = 0x192639,
  navy = 0x273c61,
  jade = 0x157075,
  pool = 0x47ada9,
  pine = 0x164a4f,
  moss = 0x638857,
  chartreuse = 0xc2cf64,
  rose = 0xf07776,
  lilac = 0x9283b6,
  gold = 0xffcc61;
export const css = (colour) => '#' + colour.toString(16).padStart(6, '0');
export function noise(seed) {
  let x = seed | 0;
  return function () {
    x = (Math.imul(1664525, x) + 1013904223) | 0;
    return (x >>> 0) / 4294967296;
  };
}
export function holder(parent, x = 0, y = 0, z = 0, a = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.rotation.y = a;
  parent.add(g);
  return g;
}
function fibres(g, w, h) {
  const random = noise(511);
  const rgba = g.createImageData(w, h);
  for (let i = 0; i < rgba.data.length; i += 4) {
    const s = 215 + random() * 40;
    rgba.data[i] = s;
    rgba.data[i + 1] = s;
    rgba.data[i + 2] = s;
    rgba.data[i + 3] = 255;
  }
  g.putImageData(rgba, 0, 0);
  g.lineCap = 'round';
  for (let i = 0; i < 3800; i++) {
    const x = random() * w,
      y = random() * h,
      r = random() * PI;
    const n = 1 + random() ** 2 * 13;
    g.lineWidth = 0.34 + random() * 0.56;
    g.strokeStyle = i % 3 === 0 ? '#84704e2f' : '#ffffffa8';
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + cos(r) * n, y + sin(r) * n * 0.57);
    g.stroke();
  }
}
function corrugated(g, w, h) {
  const random = noise(516);
  const base = g.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#ffebcc');
  base.addColorStop(0.22, '#b08e73');
  base.addColorStop(0.75, '#a18469');
  base.addColorStop(1, '#ffe7c4');
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 8; i++) {
    g.beginPath();
    const x = (i * w) / 8,
      k = w / 16;
    g.moveTo(x, 3);
    g.bezierCurveTo(x + k * 0.55, 3, x + k * 0.52, h - 2, x + k, h - 2);
    g.bezierCurveTo(x + k * 1.46, h - 2, x + k * 1.45, 3, x + k * 2, 3);
    g.lineWidth = 3.2;
    g.strokeStyle = '#453128bb';
    g.stroke();
    g.lineWidth = 1.76;
    g.strokeStyle = '#ffefd8';
    g.stroke();
  }
  for (let i = 0; i < 730; i++) {
    g.fillStyle = '#ffc58b42';
    g.fillRect(random() * w, random() * h, 1, 1);
  }
}
function vignette(g, w, h) {
  const v = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  for (const [t, k] of [
    [0, 1],
    [0.36, 0.79],
    [0.61, 0.48],
    [0.89, 0.076],
    [1, 0],
  ])
    v.addColorStop(t, 'rgba(255,255,255,' + k + ')');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
}
const colourTable = new Map();
function rgb(colour) {
  let entry = colourTable.get(colour);
  if (!entry) {
    entry = new T.Color(colour).toArray();
    colourTable.set(colour, entry);
  }
  return entry;
}
const blockUV = (u, v) => [
  [0, 0],
  [u, 0],
  [u, v],
  [0, v],
];
const length = (p, q) => hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
export class PrintShop {
  constructor() {
    this.materials = new Map();
    this.stamps = new Map();
    this.pages = [];
  }
  texture(kind) {
    if (this.materials.has(kind)) return this.materials.get(kind);
    const props = { vertexColors: true, side: T.DoubleSide };
    let material;
    switch (kind) {
      case 'lit':
        material = new T.MeshBasicMaterial({ ...props, toneMapped: false });
        break;
      case 'horizon':
        material = new T.MeshBasicMaterial({ ...props, toneMapped: false, fog: false });
        break;
      case 'shadow':
      case 'spill':
        material = new T.MeshBasicMaterial({
          ...props,
          map: canvasTex(72, 72, vignette),
          transparent: true,
          depthWrite: false,
          toneMapped: false,
          opacity: kind === 'spill' ? 0.38 : 0.51,
          blending: kind === 'spill' ? T.AdditiveBlending : T.NormalBlending,
        });
        material.forceSinglePass = true;
        break;
      default:
        material = new T.MeshLambertMaterial({
          ...props,
          map: kind === 'edge' ? canvasTex(128, 20, corrugated) : canvasTex(256, 256, fibres),
        });
        material.shadowSide = T.DoubleSide;
    }
    this.materials.set(kind, material);
    return material;
  }
  sheet() {
    // A small sheet covers the invitation in Eigenspace. The larger ones
    // are not allocated until someone actually visits the Night Fair.
    const [width, height] = this.pages.length ? [1536, 1536] : [1024, 512];
    const map = canvasTex(width, height, (g) => {
      g.fillStyle = '#ffe8c1';
      g.fillRect(0, 0, width, height);
    });
    const material = new T.MeshBasicMaterial({ map, side: T.DoubleSide, toneMapped: false });
    const key = 'imprint' + this.pages.length;
    this.materials.set(key, material);
    const page = { key, map, width, height, g: map.image.getContext('2d'), u: 0, v: 0, next: 0 };
    this.pages.push(page);
    return page;
  }
  print(id, w, h, draw, paper) {
    if (this.stamps.has(id)) return this.stamps.get(id);
    let p = this.pages.at(-1) || this.sheet();
    if (p.u + 8 + w > p.width) {
      p.v = p.next;
      p.u = 0;
    }
    if (p.v + 8 + h > p.height) p = this.sheet();
    const { g } = p,
      u = p.u + 4,
      v = p.v + 4;
    // Copying a GPU canvas onto itself may snapshot the whole atlas for
    // each edge of each sign. Type has a solid border, so paint its bleed
    // with the backing colour. Only illustrations need edge samples.
    if (paper !== undefined) {
      g.fillStyle = css(paper);
      g.fillRect(u - 4, v - 4, w + 8, h + 8);
    }
    g.save();
    g.translate(u, v);
    g.beginPath();
    g.rect(0, 0, w, h);
    g.clip();
    draw(g, w, h);
    g.restore();
    if (paper === undefined)
      for (const d of [0, 1]) {
        g.drawImage(g.canvas, u, v + d * (h - 1), w, 1, u, v + d * (h + 4) - 4, w, 4);
        g.drawImage(g.canvas, u + d * (w - 1), v - 4, 1, h + 8, u + d * (w + 4) - 4, v - 4, 4, h + 8);
      }
    p.next = Math.max(p.next, p.v + 8 + h);
    p.u += 8 + w;
    p.map.needsUpdate = true;
    const uv = blockUV(w, h).map(([x, y]) => [(u + x) / p.width, 1 - (v + h - y) / p.height]);
    const sheet = { kind: p.key, uv };
    this.stamps.set(id, sheet);
    return sheet;
  }
  cut() {
    return new Cut(this, {}, new T.Matrix4());
  }
  glow(parent, colour = gold, width = 0.58, opacity = 0.22) {
    const material = new T.SpriteMaterial({
      map: this.texture('spill').map,
      toneMapped: false,
      depthWrite: false,
      blending: T.AdditiveBlending,
      opacity,
      color: colour,
    });
    const sprite = new T.Sprite(material);
    parent.add(sprite);
    sprite.scale.setScalar(width);
    return sprite;
  }
}
export function typeset(g, text, x, y, width, height, fg, face = 'bold sans-serif') {
  g.fillStyle = css(fg);
  const words = face.split(' ');
  g.font = words.slice(0, -1).join(' ') + ' ' + height + 'px ' + words.at(-1);
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, x, y + height * 0.036, width);
}
class Cut {
  constructor(shop, batches, mat) {
    this.shop = shop;
    this.batches = batches;
    this.matrix = mat;
  }
  turn(x = 0, y = 0, z = 0, yaw = 0, pitch = 0, roll = 0, scale = 1) {
    const m = new T.Matrix4().makeRotationFromEuler(new T.Euler(pitch, yaw, roll, 'YXZ'));
    if (scale !== 1) m.scale(new T.Vector3(scale, scale, scale));
    m.setPosition(x, y, z);
    m.premultiply(this.matrix);
    return new Cut(this.shop, this.batches, m);
  }
  face(points, colour, kind = 'paper', uv = null) {
    const b = (this.batches[kind] ??= { p: [], c: [], uv: [], index: [] });
    const e = this.matrix.elements,
      start = b.p.length / 3;
    const [r, g, v] = rgb(colour);
    if (!uv) {
      const w = length(points[0], points[1]),
        h = length(points[0], points.at(-1));
      uv =
        kind === 'edge'
          ? blockUV(w / Math.max(0.012, Math.min(h, 0.079) * 6.4), Math.max(1, Math.round(h / 0.079)))
          : blockUV(w / 0.54, h / 0.54);
    }
    for (let i = 0; i < points.length; i++) {
      const [x, y, z] = points[i];
      b.p.push(
        e[0] * x + e[4] * y + e[8] * z + e[12],
        e[1] * x + e[5] * y + e[9] * z + e[13],
        e[2] * x + e[6] * y + e[10] * z + e[14],
      );
      b.c.push(r, g, v);
      b.uv.push(uv[i][0], uv[i][1]);
    }
    b.index.push(start, start + 1, start + 2);
    if (points.length === 4) b.index.push(start, start + 2, start + 3);
  }
  // Local XY cutout. Both sides retain printed ink and physically cast shade.
  front(x, y, z, w, h, colour, kind = 'paper', uv = null) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      c = y - h * 0.5,
      d = y + h * 0.5;
    this.face(
      [
        [a, c, z],
        [b, c, z],
        [b, d, z],
        [a, d, z],
      ],
      colour,
      kind,
      uv,
    );
  }
  top(x, y, z, w, d, colour, kind = 'paper', uv = null) {
    const l = x - w * 0.5,
      r = x + w * 0.5,
      b = z + d * 0.5,
      a = z - d * 0.5;
    this.face(
      [
        [l, y, b],
        [r, y, b],
        [r, y, a],
        [l, y, a],
      ],
      colour,
      kind,
      uv,
    );
  }
  block(x, y, z, w, h, d, colour, kind = 'paper', side = colour) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      c = z - d * 0.5,
      f = z + d * 0.5,
      t = y + h;
    const edge = kind === 'card' ? 'edge' : kind;
    const top = kind === 'card' ? 'paper' : kind;
    this.front(x, y + h / 2, f, w, h, side, edge);
    this.face(
      [
        [b, y, c],
        [a, y, c],
        [a, t, c],
        [b, t, c],
      ],
      side,
      edge,
    );
    this.face(
      [
        [b, y, f],
        [b, y, c],
        [b, t, c],
        [b, t, f],
      ],
      side,
      edge,
    );
    this.face(
      [
        [a, y, c],
        [a, y, f],
        [a, t, f],
        [a, t, c],
      ],
      side,
      edge,
    );
    this.top(x, t, z, w, d, colour, top);
    this.face(
      [
        [a, y, c],
        [b, y, c],
        [b, y, f],
        [a, y, f],
      ],
      colour,
      top,
    );
  }
  card(x, y, z, w, h, d, colour, side = straw) {
    this.block(x, y, z, w, h, d, colour, 'card', side);
  }
  tube(x, y, z, base, top, h, colour, count = 10, kind = 'paper', closed = true) {
    const pt = (i, r, q) => [x + sin((i * tau) / count) * r, y + q, z + cos((i * tau) / count) * r];
    for (let i = 0; i < count; i++) {
      const a = pt(i, base, 0),
        b = pt(i + 1, base, 0),
        c = pt(i + 1, top, h),
        d = pt(i, top, h);
      this.face(base === 0 ? [a, c, d] : top === 0 ? [a, b, d] : [a, b, c, d], colour, kind);
      if (!closed) continue;
      if (top) this.face([[x, y + h, z], d, c], colour, kind);
      if (base) this.face([[x, y, z], b, a], colour, kind);
    }
  }
  ball(x, y, z, r, colour, n = 8, kind = 'paper', h = r, d = r) {
    const pt = (i, a) => [
      x + sin((i * tau) / n) * r * cos(a),
      y + h * sin(a),
      z + cos((i * tau) / n) * d * cos(a),
    ];
    const m = Math.max(3, n >> 1);
    for (let k = 0; k < m; k++) {
      const a = PI * (k / m - 0.5),
        b = PI * ((k + 1) / m - 0.5);
      for (let i = 0; i < n; i++) {
        const u = pt(i, a),
          v = pt(i + 1, a),
          s = pt(i + 1, b),
          t = pt(i, b);
        this.face(k === 0 ? [u, s, t] : k === m - 1 ? [u, v, s] : [u, v, s, t], colour, kind);
      }
    }
  }
  strut(a, b, r, colour, n = 6, kind = 'paper') {
    const [x, y, z] = a,
      dx = b[0] - x,
      dy = b[1] - y,
      dz = b[2] - z;
    const l = hypot(dx, dy, dz);
    if (l < 1e-7) return;
    const rod = this.turn(x, y, z, Math.atan2(dx, dz), Math.atan2(hypot(dx, dz), dy));
    if (Array.isArray(r)) rod.block(0, 0, 0, r[0], l, r[1], colour, kind);
    else rod.tube(0, 0, 0, r, r, l, colour, n, kind, false);
  }
  curve(points, r, colour, n = 5, kind = 'paper') {
    for (let i = 1; i < points.length; i++) this.strut(points[i - 1], points[i], r, colour, n, kind);
  }
  disc(x, y, z, r, colour, n = 16, kind = 'paper') {
    const pt = (i) => [x + cos((tau * i) / n) * r, y + sin((tau * i) / n) * r, z];
    for (let i = 0; i < n; i++) this.face([[x, y, z], pt(i), pt(i + 1)], colour, kind);
  }
  arc(x, y, z, r, start, end, thick, colour, n = 12, kind = 'paper') {
    const pt = (i, a) => [
      x + a * cos(start + ((end - start) * i) / n),
      y + a * sin(start + ((end - start) * i) / n),
      z,
    ];
    for (let i = 0; i < n; i++)
      this.face([pt(i, r), pt(i + 1, r), pt(i + 1, r - thick), pt(i, r - thick)], colour, kind);
  }
  stamp(x, y, z, w, h, id, dw, dh, paint, paper) {
    const { kind, uv } = this.shop.print(id, dw, dh, paint, paper);
    this.front(x, y, z, w, h, 0xffffff, kind, uv);
  }
  label(x, y, z, w, h, text, fg = cream, bg = ink, face = 'bold sans-serif', framed = true) {
    const dw = Math.max(96, Math.min(360, Math.ceil(text.length * 18 + 26)));
    const dh = Math.max(36, Math.min(162, Math.ceil((h * dw) / w)));
    const name = [text, fg, bg, face, +framed, dh].join('.');
    const paint = (g, a, b) => {
      if (framed) {
        g.strokeStyle = css(fg);
        g.lineWidth = 1.3;
        g.strokeRect(3.1, 3.1, a - 6.2, b - 6.2);
      }
      typeset(g, text, a / 2, b / 2, a - (framed ? 19 : 7), b * (framed ? 0.62 : 0.82), fg, face);
    };
    this.stamp(x, y, z, w, h, name, dw, dh, paint, bg);
  }
  shadow(x, y, z, w, d, colour = 0x100c20) {
    this.top(x, y, z, w, d, colour, 'shadow', blockUV(1, 1));
  }
  light(x, y, z, w, d, colour = peach) {
    this.top(x, y, z, w, d, colour, 'spill', blockUV(1, 1));
  }
  bake(parent, name = '', shadow = true) {
    const g = holder(parent);
    g.name = name;
    for (const [kind, { p, c, uv, index }] of Object.entries(this.batches)) {
      const geom = new T.BufferGeometry();
      geom.setAttribute('position', new T.Float32BufferAttribute(p, 3));
      geom.setAttribute('color', new T.Float32BufferAttribute(c, 3));
      geom.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geom.setIndex(index);
      const material = this.shop.texture(kind);
      const mesh = new T.Mesh(geom, material);
      if (material.isMeshLambertMaterial) {
        geom.computeVertexNormals();
        mesh.castShadow = shadow;
        mesh.receiveShadow = true;
      } else if (material.transparent) mesh.renderOrder = kind === 'shadow' ? 2 : 3;
      g.add(mesh);
    }
    return g;
  }
}

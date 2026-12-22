// The Lighthaven campus. Building footprints come from OpenStreetMap (© OpenStreetMap contributors, ODbL),
// rotated ~9° so the lot is axis-aligned; everything else follows the venue's public aerial and photos.
// Units are metres; +x is east (Telegraph Ave), +z is south (Stuart St).
import { furniture } from './scenery-contact.js';
import { THREE, scene, mat, flat, canvasTex, box, boxGeo, cyl, slab, quad, prop, solid, seg } from './engine.js';

import { cuts, along, missingBlocks } from './skirting.js';
import { head as crack } from './mouse-path.js';
import { neighbourhood } from './east-bay.js';
import { pitchRoof, coverWithMesh } from './shapes.js';
import { sill as entrance, floor as innFloor, ceiling as innCeiling } from './inn-plan.js';
import { northLight, dormer } from './linen.js';
import { opening, roofDoor } from './garret.js';
import { gardenCircuit } from './power.js';
import { oddsBoard, meetingScreen } from './case-art.js';
import { sign as plaque, shade, canvasLight } from './details.js';
import { aumann, bayes, otherRooms, sleepingPlaces, eigenspace } from './rooms.js';
import { fountain } from './fountain.js';
import { ratPark, roseGarden, fireside, lightTables } from './garden.js';
import { innFront, bayesTrim } from './facades.js';
import { courtyard, gardens } from './campus.js';

const WALL_T = 0.3,
  FLOOR_H = 3.0,
  DOOR_H = 2.1,
  HOLE_H = 0.136;
export const buildings = [];
export const W = { spots: {}, tickers: [], openWindows: [], pitches: [] };
const DS = THREE.DoubleSide;

// ---------- painted textures ----------
function windowTex(frame, lit) {
  return canvasTex(256, 320, (g, w, h) => {
    const glass = g.createLinearGradient(0, 0, 0, h);
    if (lit) {
      glass.addColorStop(0, '#bd6932');
      glass.addColorStop(0.45, '#fff6c0');
      glass.addColorStop(1, '#d88f45');
    } else {
      glass.addColorStop(0, '#557691');
      glass.addColorStop(0.45, '#27364a');
      glass.addColorStop(1, '#191c26');
    }
    g.fillStyle = glass;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2; i++) {
      const x = i ? 204 : 0;
      for (let j = 0; j < 54; j++) {
        g.fillStyle = 'rgba(255,228,192,' + (lit ? 0.18 : 0.072) * (2 + Math.sin(j * 0.48)) + ')';
        g.fillRect(x + j, 0, 1, h);
      }
    }
    g.fillStyle = frame;
    for (const x of [0, 124, 244]) g.fillRect(x, 0, x === 124 ? 8 : 12, h);
    for (const y of [0, 136, 309]) g.fillRect(0, y, w, 11);
    for (const x of [65, 186]) g.fillRect(x, 0, 4, 137);
    g.fillRect(0, 70, w, 4);
    g.fillStyle = 'rgba(10,15,24,.32)';
    g.fillRect(0, 11, w, 14);
  });
}
function makeTextures() {
  const T = {};
  // Tudor half-timbering over the stucco photo texture.
  T.tudor = canvasTex(
    512,
    512,
    (g, w, h) => {
      g.fillStyle = 'rgba(250,232,196,.45)';
      g.fillRect(0, 0, w, h);
      g.fillStyle = '#6a2428';
      g.fillRect(0, 0, w, 26);
      g.fillRect(0, h - 26, w, 26);
      g.fillRect(0, h / 2 - 10, w, 20);
      for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 22, h);
      g.lineWidth = 20;
      g.strokeStyle = '#6a2428';
      g.beginPath();
      g.moveTo(140, h - 20);
      g.lineTo(250, h / 2 + 8);
      g.moveTo(396, h - 20);
      g.lineTo(280, h / 2 + 8);
      g.moveTo(140, h / 2 - 8);
      g.lineTo(250, 24);
      g.moveTo(396, h / 2 - 8);
      g.lineTo(280, 24);
      g.stroke();
    },
    'stucco',
  );
  T.lattice = canvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#f4f1e8';
    g.lineWidth = 9;
    for (let i = -128; i < 256; i += 32) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 128, 128);
      g.stroke();
      g.beginPath();
      g.moveTo(i + 128, 0);
      g.lineTo(i, 128);
      g.stroke();
    }
  });
  T.glow = canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,220,150,.7)');
    gr.addColorStop(1, 'rgba(255,170,60,0)');
    g.clearRect(0, 0, w, h);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
  });
  const scribble = (g, x, y, n, col) => {
    g.strokeStyle = col;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x, y);
    for (let i = 1; i <= n; i++) g.lineTo(x + i * 16, y + Math.sin(i * 1.7 + x) * 6);
    g.stroke();
  };
  T.whiteboard = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f6f8f6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#1d3f8f';
    g.font = 'bold 32px Trebuchet MS, sans-serif';
    g.fillText('P(H|E) = P(E|H)·P(H) / P(E)', 24, 52);
    g.fillStyle = '#b3261e';
    g.font = 'bold 28px Trebuchet MS, sans-serif';
    g.fillText('DO NOT ERASE', 282, 232);
    g.strokeStyle = '#b3261e';
    g.lineWidth = 3;
    g.strokeRect(270, 200, 226, 42);
    for (let i = 0; i < 4; i++) scribble(g, 28, 96 + i * 30, 10 + i, i % 2 ? '#2a7a3b' : '#222');
    g.strokeStyle = '#222';
    g.beginPath();
    g.moveTo(300, 180);
    g.lineTo(300, 90);
    g.moveTo(300, 180);
    g.lineTo(480, 180);
    g.stroke();
    g.strokeStyle = '#1d3f8f';
    g.beginPath();
    for (let x = 0; x <= 172; x += 6) g.lineTo(304 + x, 176 - 80 * Math.exp(-((x - 80) ** 2) / 1200));
    g.stroke();
  });
  T.whiteboard2 = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f6f8f6';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#222';
    g.font = 'bold 30px Trebuchet MS, sans-serif';
    g.fillText('SCHEDULE', 24, 46);
    ['09:00  opening', '10:30  lightning talks', '13:00  lunch on the lawn', '19:00  fire pit'].forEach((s, i) => {
      g.fillStyle = i % 2 ? '#1d3f8f' : '#2a7a3b';
      g.font = '27px Trebuchet MS, sans-serif';
      g.fillText(s, 32, 96 + i * 40);
    });
  });
  T.badge = canvasTex(128, 96, (g, w, h) => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#c0392b';
    g.fillRect(0, 0, w, 36);
    g.fillStyle = '#fff';
    g.font = 'bold 22px Trebuchet MS, sans-serif';
    g.fillText('HELLO', 28, 26);
    g.strokeStyle = '#333';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(16, 68);
    g.bezierCurveTo(40, 44, 60, 92, 112, 60);
    g.stroke();
  });
  T.sign = canvasTex(512, 64, (g, w, h) => {
    g.fillStyle = '#7b443d';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3d9';
    g.font = 'bold 39px Georgia, serif';
    g.letterSpacing = '4px';
    g.textAlign = 'center';
    g.fillText('ROSE GARDEN INN', w / 2, 46);
  });
  T.wallOff = canvasTex(128, 64, (g, w, h) => {
    g.fillStyle = '#07090c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#13171d';
    for (let x = 0; x < w; x += 16) {
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, h);
      g.stroke();
    }
  });
  T.odds = canvasTex(1024, 512, oddsBoard);
  T.wallOn = canvasTex(1024, 512, meetingScreen);
  return T;
}

// ---------- roofs ----------
function roof(parent, x1, z1, x2, z2, y, rh, axis, hip, roofMat, gableMat, attic = false) {
  const o = 0.45;
  x1 -= o;
  z1 -= o;
  x2 += o;
  z2 += o;
  let skin;
  if (x2 >= -25.35 && x1 < 24 && z1 < 48.61 && z2 > -21) {
    const c = pitchRoof(solid(x1, z1, x2, z2, y + rh, y - 0.041), y, axis === 'x', hip);
    if (attic) skin = c;
    W.pitches.push(c);
  }
  // Work in (a,b): a runs along the ridge, b across it.
  const P = (a, b, h) => (axis === 'x' ? [a, y + h, b] : [b, y + h, a]);
  const [a1, a2, b1, b2] = axis === 'x' ? [x1, x2, z1, z2] : [z1, z2, x1, x2];
  const bc = (b1 + b2) / 2,
    r1 = a1 + hip,
    r2 = a2 - hip;
  const pos = [],
    uv = [],
    gpos = [],
    guv = [];
  const tri = (arr, ...pts) => pts.forEach((p) => arr.push(...p));
  const T = 1.6,
    slope = Math.hypot(bc - b1, rh) / T;
  const face = (pa, pb, pc, pd, ua, ub, uc, ud) => {
    tri(pos, pa, pb, pc, pa, pc, pd);
    uv.push(ua, 0, ub, 0, uc, slope, ua, 0, uc, slope, ud, slope);
  };
  if (attic) {
    northLight(pos, uv, P, a1, a2, r1, r2, b1, bc, rh, T, slope);
    dormer(parent);
  } else face(P(a1, b1, 0), P(a2, b1, 0), P(r2, bc, rh), P(r1, bc, rh), a1 / T, a2 / T, r2 / T, r1 / T);
  if (attic) opening(pos, uv, P, a1, a2, r1, r2, bc, b2, rh, T);
  else face(P(a2, b2, 0), P(a1, b2, 0), P(r1, bc, rh), P(r2, bc, rh), a2 / T, a1 / T, r1 / T, r2 / T);
  for (const [a, r] of [
    [a1, r1],
    [a2, r2],
  ]) {
    if (hip > 0) {
      tri(pos, P(a, b1, 0), P(a, b2, 0), P(r, bc, rh));
      uv.push(b1 / T, 0, b2 / T, 0, bc / T, slope);
    } else {
      const i = a === a1 ? o : -o,
        gh = rh * (1 - o / (bc - b1));
      tri(gpos, P(a + i, b1 + o, 0), P(a + i, b2 - o, 0), P(a + i, bc, gh));
      guv.push(b1 / 3.1, 0, b2 / 3.1, 0, bc / 3.1, gh / 3.1);
    }
  }
  const mk = (p, u, m) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
    g.computeVertexNormals();
    const n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) if (n.getY(i) < 0) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
    const dm = m.clone();
    dm.side = DS;
    dm.shadowSide = DS;
    const mesh = new THREE.Mesh(g, dm);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  };
  if (skin) {
    delete skin.planes;
    skin.underside = 0.224;
    skin.bot -= 0.204;
    coverWithMesh(
      skin,
      pos,
      Array.from({ length: pos.length / 3 }, (_, i) => i),
    );
    W.hatch = roofDoor(parent);
  }
  mk(pos, uv, roofMat);
  if (gpos.length) mk(gpos, guv, gableMat);
}

// Leaded upper panes in Aumann's white parlor. Only the metal is opaque,
// so the garden can still be seen through the loops from either side.
function parlorGlass() {
  const map = canvasTex(600, 256, (g) => {
    for (let i = 0; i < 4; i++) {
      const x = 75 + 150 * i;
      g.lineWidth = 6;
      g.strokeStyle = '#68513a';
      g.beginPath();
      g.ellipse(x, 128, 65, 104, 0, 0, 2 * Math.PI);
      g.stroke();
      for (const y of [0, 256]) {
        g.beginPath();
        g.moveTo(x - 32, y);
        g.lineTo(x, y ? 214 : 42);
        g.lineTo(x + 32, y);
        g.stroke();
      }
      g.fillStyle = i % 2 ? '#bb9848' : '#72885a';
      g.beginPath();
      g.moveTo(x - 75, 85);
      g.lineTo(x - 59, 128);
      g.lineTo(x - 75, 171);
      g.lineTo(x - 91, 128);
      g.closePath();
      g.fill();
      g.stroke();
    }
  });
  return flat(0xfff9eb, { map, side: DS, alphaTest: 0.32 });
}
// ---------- buildings ----------
// Raise the lower sash on usable courtyard windows. Keep shared walls,
// projecting bays and the upper floors glazed.
function raisedSash(room, x, z, axis) {
  if (z < -5.45 || (x < -20.81 && z < 8)) return false;
  switch (room) {
    case 'Aumann Hall':
      // The odds board covers the west window of the south entry.
      // Raise the sash on the entry's clear east wall instead.
      if (z === 19) return x > 5.1;
      return (
        (x === 8.4 && z > 16) || (x === 0 && Math.abs(z - 12) > 1) || z === 16 || (x === 19.7 && z > 4 && z < 9)
      );
    case 'Bayes House':
      return (z === 26.2 && x < 8) || (z === 39.4 && (x === 6 || x > 11)) || (x === 13.7 && z > 30 && z < 37);
    case 'Bayes sunroom':
      return x === -6.7 || axis === 'z';
    case 'Gym':
      return x === -14.4;
    case 'Corner room':
      return (z === 6.86 && x < -15) || x === -12.67;
    case 'Darwin Den':
      return (z === 10 && x < -10) || z === 17.5 || (x === -8.1 && z < 14);
    case 'Eigenspace':
      return z === -5.5 && x > -14.4;
    default:
      return false;
  }
}
// rects: [x1,z1,x2,z2]. doors: {x,z,w,rat?} on the outline. Buildings with a `floor` can be entered.
function building(o) {
  const b = { name: o.name, doors: o.doors || [], h: o.h, rects: o.rects, enter: !!o.floor };
  const grp = new THREE.Group();
  scene.add(grp);
  b.contains = (x, z) => o.rects.some((r) => x > r[0] && x < r[2] && z > r[1] && z < r[3]);
  const H = o.h,
    band = o.base ? (o.baseH ?? FLOOR_H) : 0;
  const upper = o.wall,
    lower = o.base || o.wall;
  const inner = mat('stucco', o.inside ?? 0xf0e8d8);
  const trim = flat(o.trim ?? 0xf2efe6);
  const insideTrim =
    o.name === 'Aumann Hall' ? flat(0xfffcf6) : o.name === 'Bayes House' ? mat('oak', 0x95674c) : trim;
  const leaded = o.name === 'Aumann Hall' && parlorGlass();
  const fr = o.frame ?? '#f2efe6';
  W.winTex[fr] ||= windowTex(fr, false);
  W.winLit[fr] ||= windowTex(fr, true);
  const winOut = new THREE.MeshStandardMaterial({
    map: W.winTex[fr],
    roughness: 0.438,
    emissiveMap: W.winLit[fr],
    emissive: 0x000000,
  });
  const winIn = flat(0x7495ae, { transparent: true, opacity: 0.16, depthWrite: false, side: DS, roughness: 0.19 });
  W.winMats.push(winOut);
  // A few occupied upstairs rooms are on a separate line. Unoccupied
  // rooms reflect the sky, even at night. No glow is baked into the glass.
  const dark = flat(0xffffff, { map: W.winTex[fr], roughness: 0.438 });
  b.glass = winOut;
  b.darkGlass = dark;
  const eps = 0.01;

  const pieces = [];
  o.rects.forEach((r, i) => {
    const [x1, z1, x2, z2] = r;
    const edges = [
      ['z', z1, x1, x2, -1],
      ['z', z2, x1, x2, 1],
      ['x', x1, z1, z2, -1],
      ['x', x2, z1, z2, 1],
    ];
    for (const [ax, c, a, bb, sgn] of edges) {
      let ivs = [[a, bb]];
      o.rects.forEach((q, j) => {
        if (i === j) return;
        const [qc1, qc2, qa1, qa2] = ax === 'z' ? [q[1], q[3], q[0], q[2]] : [q[0], q[2], q[1], q[3]];
        if (c < qc1 - eps || c > qc2 + eps) return;
        ivs = ivs.flatMap(([s, e]) => {
          if (qa1 >= e || qa2 <= s) return [[s, e]];
          const out = [];
          if (qa1 > s + eps) out.push([s, Math.min(e, qa1)]);
          if (qa2 < e - eps) out.push([Math.max(s, qa2), e]);
          return out.filter((v) => v[1] - v[0] > eps);
        });
      });
      ivs.forEach(([s, e]) => pieces.push({ ax, c, s, e, sgn }));
    }
  });

  for (const p of pieces) {
    const gaps = cuts(o.name,p).sort((a,b)=>a.at-b.at);
    const linen = o.name === 'Aumann Hall' && p.ax === 'z' && p.c === entrance.z;
    const left = entrance.x - entrance.half,
      right = entrance.x + entrance.half;
    const doors = (o.doors || [])
      .filter(
        (d) =>
          Math.abs((p.ax === 'z' ? d.z : d.x) - p.c) < 0.25 &&
          (p.ax === 'z' ? d.x : d.z) > p.s &&
          (p.ax === 'z' ? d.x : d.z) < p.e,
      )
      .map((d) => ({ at: p.ax === 'z' ? d.x : d.z, w: d.w ?? 1.5, rat: d.rat }))
      .sort((a, c) => a.at - c.at);
    const pt = (t, off = 0) => (p.ax === 'z' ? [t, p.c + off * p.sgn] : [p.c + off * p.sgn, t]);
    const outward = (p.ax === 'z') === p.sgn < 0;
    const face = (s, e, y0, y1, m, off, out, tile, fit) => {
      if (e - s < eps || y1 - y0 < eps) return null;
      if(gaps.length && y0 === 0 && y1>crack && Math.abs(off)===WALL_T/2) {
        if(gaps.some(q => (q.side<0)===out && q.at >= s-.115 && q.at <= e+.115)){
          along(gaps,s,e,out,(a,b)=> face(a,b,0,crack,m,off,out,tile,fit));
          return face(s,e,crack,y1,m,off,out,tile,fit);
        }
      }
      const [A, B] = out === outward ? [pt(s, off), pt(e, off)] : [pt(e, off), pt(s, off)];
      return quad(grp, A[0], A[1], B[0], B[1], y0, y1, m, tile, fit);
    };
    // Walls are drawn a half-thickness either side of the footprint. Carry
    // both skins right to the return at a corner, including untrimmed wings.
    // Stop at the start of the jamb on every actual door and window.
    const ends = (s, e) => [s === p.s ? s - WALL_T / 2 : s, e === p.e ? e + WALL_T / 2 : e];
    const wallBit = (s, e, y0) => {
      if (e - s < eps) return;
      [s, e] = ends(s, e);
      if (band) {
        face(s, e, y0, band, lower, WALL_T / 2, true, 1.8);
        const top = (a, b, low = Math.max(y0, band), high = H) =>
          face(a, b, low, high, upper, WALL_T / 2, true, o.tile ?? 2);
        if (linen && s < right && e > left) {
          if (s < left) top(s, left);
          if (e > right) top(right, e);
          const a = Math.max(s, left),
            b = Math.min(e, right);
          top(a, b, band, entrance.deck);
          top(a, b, entrance.head, H);
        } else top(s, e);
      } else face(s, e, y0, H, upper, WALL_T / 2, true, o.tile ?? 2);
      if (b.enter) face(s, e, y0, FLOOR_H, inner, -WALL_T / 2, false, 3);
    };
    const collide = (s, e, bot) => {
      if (e - s < eps) return;
      [s, e] = ends(s, e);
      const fill = (a, b, from = bot, to = H) => {
        if (b - a < eps) return;
        const [A, B] = [pt(a, -WALL_T / 2), pt(b, WALL_T / 2)];
        solid(A[0], A[1], B[0], B[1], to, from);
      };
      if (linen && s < right && e > left) {
        fill(s, left);
        fill(right, e);
        const a = Math.max(left, s),
          b = Math.min(right, e);
        fill(a, b, bot, entrance.deck);
        fill(a, b, entrance.head, H);
      } else fill(s, e);
    };
    const dense = o.name !== 'n' && o.windows !== false;
    const len = p.e - p.s,
      count = Math.floor(len / (dense ? 2.64 : 3.6)),
      windows = [];
    const beam = (start, end, y, h, offset, depth, m = trim) => {
      const [x, z] = pt((start + end) / 2, offset);
      return box(grp, p.ax === 'z' ? end - start : depth, h, p.ax === 'x' ? end - start : depth, m, x, y, z);
    };
    if (o.windows !== false)
      for (let i = 0; i < count; i++) {
        const t = p.s + ((i + 0.5) * len) / count;
        const half = o.panoramic && p.ax === 'x' && p.sgn === 1 ? 1.32 : o.name === 'Darwin Den' ? 0.76 : 0.624;
        if (!doors.some((d) => Math.abs(d.at - t) < d.w / 2 + half + 0.14)) windows.push([t - half, t + half]);
        const customFront = o.name === 'Aumann Hall' && p.ax === 'x' && p.c === 19.7;
        const customBay = o.name === 'Bayes House' && p.ax === 'z' && Math.abs(Math.abs(t - 6) - 3.08) < 0.1;
        if (H > 5.24 && !customFront && !customBay) {
          const base = H > 5.9 ? 3.8 : 3.42,
            height = H > 5.9 ? 1.56 : 1.38;
          const occupied = (i + Math.round(Math.abs(p.c))) % (b.enter ? 4 : 7) === 0;
          const panel = face(
            t - half,
            t + half,
            base,
            base + height,
            occupied ? winOut : dark,
            0.181,
            true,
            1,
            true,
          );
          if (linen && Math.abs(t - entrance.x) < 0.001) {
            // The sash still seals the wall when resuming an earlier save.
            const plug = solid(left, p.c - 0.172, right, p.c + 0.146, entrance.head, entrance.deck);
            W.innSash = {
              panel,
              set(open) {
                panel.visible = !open;
                plug.bot = open ? entrance.head : entrance.deck;
              },
            };
          }
          if (dense) {
            beam(t - half - 0.117, t + half + 0.117, base - 0.09, 0.09, 0.229, 0.2);
            beam(t - half - 0.1, t + half + 0.1, base + height, 0.079, 0.21, 0.13);
            for (const u of [t - half, t + half]) beam(u - 0.038, u + 0.038, base, height, 0.197, 0.085);
          }
        }
      }
    const wallSection = (start, end) => {
      if (end - start < eps) return;
      let wallStart = start;
      let x = start;
      for (const [a, b] of windows) {
        if (a < start || b > end) continue;
        const low = 0.824,
          high = 2.46;
        if (o.floor) {
          wallBit(x, a, 0);
          wallBit(a, b, high);
          face(a, b, 0, low, lower, WALL_T / 2, true, o.tile ?? 1.8);
          face(a, b, 0, low, inner, -WALL_T / 2, false, 3);
          const c = (a + b) / 2;
          const [wx, wz] = pt(c);
          const raised = raisedSash(o.name, wx, wz, p.ax);
          const rail = raised ? high - 0.686 : low;
          if (raised) {
            const left = a + 0.064,
              right = b - 0.064;
            collide(wallStart, left, 0);
            wallStart = right;
            const [[x0, z0], [x1, z1]] = [pt(left, -0.231), pt(right, 0.235)];
            solid(x0, z0, x1, z1, low + 0.062);
            collide(left, right, rail);
            W.openWindows.push({
              room: o.name,
              x: wx,
              z: wz,
              nx: p.ax === 'x' ? p.sgn : 0,
              nz: p.ax === 'z' ? p.sgn : 0,
              width: right - left,
              sill: low + 0.062,
              rail,
            });
          }
          const glass = face(a, b, rail, high, winIn, 0, true, 1, true);
          glass.castShadow = glass.receiveShadow = false;
          const col = o.name === 'Aumann Hall' && p.c === 19.7 ? flat(0x90504b) : insideTrim;
          for (const u of [a, b]) beam(u - 0.052, u + 0.052, low, high - low, 0, 0.39, col);
          beam(a, b, high - 0.05, 0.092, 0, 0.39, col);
          beam(a, b, low - 0.018, 0.08, 0, 0.4, col);
          if (raised) {
            // Stacked sash rails, a deep resting sill and inset brass finger pulls.
            beam(a, b, rail, 0.069, -0.065, 0.107, col);
            beam(a, b, rail + 0.069, 0.012, -0.06, 0.082, flat(0x77573e));
            beam(a, b, low + 0.007, 0.055, -0.016, 0.497, col);
            for (const d of [-0.22, 0.22]) {
              beam(
                c + d - 0.061,
                c + d + 0.061,
                rail + 0.014,
                0.027,
                -0.124,
                0.019,
                flat(0x91632a, { metalness: 0.55, roughness: 0.46 }),
              );
            }
          }
          beam(c - 0.027, c + 0.027, rail, high - rail, -0.025, 0.081, col);
          beam(a, b, high - 0.59, 0.055, -0.025, 0.082, col);
          if (leaded) {
            const lattice = face(a, b, high - 0.564, high - 0.033, leaded, -0.058, true, 1, true);
            lattice.castShadow = false;
          } else {
            for (const d of [-0.31, 0.31])
              beam(c + d - 0.014, c + d + 0.014, high - 0.59, 0.575, -0.025, 0.042, col);
            beam(a, b, high - 0.307, 0.024, -0.025, 0.042, col);
          }
          if (leaded || o.name === 'Bayes House') {
            beam(a - 0.112, b + 0.112, low - 0.038, 0.07, -0.201, 0.152, insideTrim);
            beam(a - 0.091, b + 0.091, high, 0.062, -0.17, 0.103, insideTrim);
            for (const side of [a, b])
              beam(side - 0.066, side + 0.066, low, high - low, -0.174, 0.102, insideTrim);
          }
        } else {
          wallBit(x, b, 0);
          face(a, b, low, high, dark, 0.182, true, 1, true);
          if (dense) for (const u of [a, b]) beam(u - 0.044, u + 0.044, low, high - low, 0.202, 0.108);
        }
        if (dense) {
          beam(a - 0.128, b + 0.128, low - 0.089, 0.095, 0.222, 0.224);
          beam(a - 0.113, b + 0.113, high, 0.088, 0.215, 0.155);
          beam(a - 0.141, b + 0.141, high + 0.086, 0.038, 0.231, 0.177);
        }
        x = b;
      }
      wallBit(x, end, 0);
      collide(wallStart, end, 0);
      if (b.enter) {
        along(gaps,start,end,false,(a,b)=>beam(a,b,0.023,0.14,-0.17,0.062,insideTrim));
        beam(start, end, 2.855, 0.145, -0.201, 0.115, insideTrim);
        beam(start, end, 2.805, 0.05, -0.168, 0.102, insideTrim);
      }
    };
    if (dense) {
      beam(p.s - 0.19, p.e + 0.19, H - 0.182, 0.164, 0.208, 0.23);
      beam(p.s - 0.27, p.e + 0.27, H - 0.072, 0.104, 0.325, 0.203);
      if (H > 5.5) beam(p.s - 0.15, p.e + 0.15, 2.96, 0.14, 0.183, 0.15);
      for (const u of [p.s, p.e]) beam(u - 0.132, u + 0.132, 0, H - 0.1, 0.115, 0.172);
    }
    if (!dense && b.enter) {
      for (const u of [p.s, p.e]) beam(u - 0.166, u + 0.166, 0, H, 0.097, 0.16, trim);
      beam(p.s - 0.169, p.e + 0.169, H - 0.143, 0.155, 0.16, 0.112, trim);
      beam(p.s - 0.161, p.e + 0.161, 0, 0.135, 0.136, 0.088, mat('stone', 0xc3b299));
    }
    let cur = p.s;
    for (const d of doors) {
      const s = d.at - d.w / 2,
        e = d.at + d.w / 2,
        top = d.rat ? HOLE_H : DOOR_H;
      wallSection(cur, s);
      wallBit(s, e, top);
      collide(s, e, top);
      // reveal: jambs and lintel so the opening has thickness
      const jm = (d.rat ? flat(0x1a120c) : trim).clone();
      jm.side = DS;
      for (const t of [s, e]) {
        const a = pt(t, -WALL_T / 2),
          c = pt(t, WALL_T / 2);
        quad(grp, a[0], a[1], c[0], c[1], 0, top, jm);
      }
      const a = pt(s, -WALL_T / 2),
        c = pt(e, WALL_T / 2);
      slab(
        grp,
        Math.min(a[0], c[0]),
        Math.min(a[1], c[1]),
        Math.max(a[0], c[0]),
        Math.max(a[1], c[1]),
        top,
        jm,
        2,
        true,
      );
      if (!d.rat) {
        // door casing
        for (const t of [s - 0.06, e + 0.06]) {
          const q = pt(t, WALL_T / 2 + 0.03);
          box(grp, 0.12, DOOR_H + 0.1, 0.12, trim, q[0], 0, q[1]);
        }
        const center = pt(d.at, 0.242);
        const yaw = p.ax === 'x' ? (p.sgn * Math.PI) / 2 : p.sgn === 1 ? 0 : Math.PI;
        plaque(grp, o.name, center[0], 2.391, center[1], yaw, 1.56, 0.323);
        const q = pt(d.at, WALL_T / 2 + 0.03);
        box(
          grp,
          p.ax === 'z' ? d.w + 0.24 : 0.12,
          0.12,
          p.ax === 'z' ? 0.12 : d.w + 0.24,
          trim,
          q[0],
          DOOR_H,
          q[1],
        );
      }
      cur = e;
    }
    wallSection(cur, p.e);
  }
  o.rects.forEach((r) => {
    if (b.enter) {
      slab(
        grp,
        r[0],
        r[1],
        r[2],
        r[3],
        0.03,
        mat(o.floor, o.floorTint ?? 0xffffff, { rough: 0.55 }),
        o.floorTile ?? 1.6,
      );
      slab(grp, r[0], r[1], r[2], r[3], FLOOR_H, mat('stucco', 0xf4efe6), 3, true);
      if (o.name === 'Aumann Hall' && r[1] === entrance.z) {
        solid(r[0], r[1], r[2], r[3], innFloor, FLOOR_H);
        solid(r[0], r[1], r[2], r[3], H, innCeiling);
      } else solid(r[0], r[1], r[2], r[3], H, FLOOR_H);
    } else solid(r[0] + 0.2, r[1] + 0.2, r[2] - 0.2, r[3] - 0.2, H);
  });
  (o.roofs || []).forEach((r) =>
    roof(
      grp,
      r.r[0],
      r.r[1],
      r.r[2],
      r.r[3],
      r.y ?? H,
      r.h,
      r.axis,
      r.hip ?? 0,
      r.mat || o.roofMat,
      upper,
      r.attic,
    ),
  );
  buildings.push(b);
  return b;
}

// ---------- small builders ----------
function fence(x1, z1, x2, z2, h, m, t = 0.1, collide = true) {
  const w = Math.abs(x2 - x1) + t,
    d = Math.abs(z2 - z1) + t;
  box(scene, w, h, d, m, (x1 + x2) / 2, 0, (z1 + z2) / 2, 1.2);
  if (collide) solid(x1 - t / 2, z1 - t / 2, x2 + t / 2, z2 + t / 2, h);
}
function post(x, z, h, r = 0.05, color = 0x3a3a3c) {
  cyl(scene, r, r, h, flat(color, { roughness: 0.5, metalness: 0.4 }), x, 0, z, 8);
  solid(x - r, z - r, x + r, z + r, h);
}
function whiteboard(x, z, rot, map, w = 2.4) {
  const g = new THREE.Group();
  box(g, w + 0.08, 1.28, 0.05, flat(0xb8bcc2, { roughness: 0.4, metalness: 0.5 }), 0, 0.72, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.2), flat(0xffffff, { map, roughness: 0.35 }));
  face.position.set(0, 1.36, 0.03);
  g.add(face);
  for (const s of [-1, 1]) {
    const a = s * (w / 2 - 0.1),
      xx = x + (rot % 2 ? 0 : a),
      zz = z + (rot % 2 ? a : 0);
    solid(xx - 0.025, zz - 0.025, xx + 0.025, zz + 0.025, 0.72);
    box(g, 0.04, 0.74, 0.04, flat(0x8a8f95), a, 0, 0);
    box(g, 0.05, 0.04, 0.5, flat(0x8a8f95), s * (w / 2 - 0.1), 0, 0);
  }
  g.position.set(x, 0, z);
  g.rotation.y = (rot * Math.PI) / 2;
  scene.add(g);
  const hw = rot % 2 ? 0.08 : w / 2,
    hd = rot % 2 ? w / 2 : 0.08;
  solid(x - hw, z - hd, x + hw, z + hd, 2.0, 0.7);
}
const sail = (a, b, c, color = 0xffd17a) => shade(a, b, c, color);

// String lights: bulbs hang on catenaries between points [x,y,z].
const bulbPts = [];
function stringLights(pts, sag = 0.5) {
  const line = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i],
      b = pts[i + 1];
    const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.8));
    for (let k = 0; k <= n; k++) {
      const t = k / n,
        y = a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t);
      const p = [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t];
      line.push(new THREE.Vector3(...p));
      if (k > 0 && k < n) bulbPts.push([p[0], p[1] - 0.084, p[2]]);
    }
  }
  scene.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(line),
      new THREE.LineBasicMaterial({ color: 0x151515 }),
    ),
  );
}

export function buildWorld() {
  W.winTex = {};
  W.winLit = {};
  W.winMats = [];
  W.garden = gardenCircuit();
  const T = (W.T = makeTextures());
  const S = W.spots;
  const P = (n, x, z, o) => prop(scene, n, x, z, o);

  // ----- ground -----
  const G = (x1, z1, x2, z2, m, tile, y = 0) => slab(scene, x1, z1, x2, z2, y, m, tile);
  G(-160, -140, 160, 160, mat('concrete', 0xf0ece2), 3, -0.03); // city block base / sidewalks
  G(-160, 50.5, 160, 62, mat('asphalt', 0x9a9a9a), 4, -0.015); // Stuart St
  const turf = mat('turf', 0xd7cfb0, { rough: 1 }),
    sand = mat('sandstone', 0xfdebd2),
    pav = mat('path', 0xffe5d2),
    mulch = mat('mulch', 0x9a7a5a),
    conc = mat('concrete', 0xd9d4c8);
  G(-25.4, 33, -6.7, 48.6, turf, 1.5, 0.012); // Rat Park
  G(-8.5, 16, 20, 26.2, turf, 1.5, 0.012); // central courtyard
  G(-8.5, -5.5, 0, 16, turf, 1.5, 0.014);
  G(-14.4, -5.5, -8.5, 4.2, turf, 1.5, 0.012); // Eigenspace lawn
  G(-15.8, 17.5, -6.7, 33, pav, 1.6, 0.01); // passage
  G(-25.4, 8, -8.5, 19.5, pav, 1.6, 0.008);
  G(8, 19, 13.6, 26.2, pav, 1.6, 0.016);
  G(-6.7, 39.4, 22, 48.6, sand, 2.5, 0.01); // Bayes south garden (decomposed granite)
  G(13.7, 26.2, 27, 39.4, turf, 1.5, 0.011);
  G(-3, 41.3, 10, 46.7, turf, 1.5, 0.02);
  G(19.7, -5.5, 35, 26.2, mulch, 2, 0.01); // Aumann front garden
  G(19.7, 4.6, 33, 7.4, conc, 1.5, 0.02);
  G(24, 7.4, 26.2, 26.2, conc, 1.5, 0.02);
  G(24, -5.5, 26.2, 4.6, conc, 1.5, 0.02);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(15, 300), mat('asphalt', 0x9a9a9a));
  road.geometry.attributes.uv.array.forEach((v, i, a) => (a[i] = v * (i % 2 ? 75 : 4)));
  road.rotation.x = -Math.PI / 2;
  road.rotation.z = -Math.atan(0.27);
  road.position.set(46.5, -0.01, 7);
  road.receiveShadow = true;
  scene.add(road);

  // ----- campus buildings -----
  const slate = mat('slate', 0xb0b0b4),
    darkSlate = mat('shingle', 0x7e7174),
    brownShingle = mat('slate', 0x9a7a5c);
  const stone = mat('stone', 0xfff6e1),
    whiteSiding = mat('siding', 0xfffdf8, { rot: true }),
    yellow = mat('siding', 0xefd78a, { rot: true });
  stone.color.multiplyScalar(1.401);
  W.aumann = building({
    name: 'Aumann Hall',
    rects: [
      [0, -2.5, 19.7, 16],
      [1.8, 16, 8.4, 19],
    ],
    h: 6.2,
    wall: flat(0xffffff, { map: T.tudor, roughness: 0.9 }),
    tile: 3.1,
    base: stone,
    roofMat: darkSlate,
    frame: '#6a2428',
    trim: 0x743a37,
    floor: 'parquet',
    floorTint: 0xffe5cd,
    inside: 0xfffefe,
    doors: [
      { x: 19.7, z: 6, w: 1.8 },
      { x: 0, z: 8, w: 1.5 },
      { x: 5.1, z: 19, w: 1.5 },
    ],
    roofs: [
      { r: [0, -2.5, 19.7, 16], h: 2.63, axis: 'x', hip: 3.2, attic: true },
      { r: [11.5, -2.3, 20.1, 4.4], h: 2.7, axis: 'x', y: 6.22 },
      { r: [11.5, 8.2, 20.1, 15.8], h: 2.7, axis: 'x', y: 6.22 },
      { r: [1.8, 13, 8.4, 19], h: 1.7, axis: 'z', y: 6.2 },
    ],
  });
  innFront(W);
  missingBlocks();
  box(scene, 1.0, 5.2, 1.0, mat('brick', 0xc9907a), 4, 5, 4, 1); // chimney
  solid(3.5, 3.5, 4.5, 4.5, 10.2, 5);
  W.bayes = building({
    name: 'Bayes House',
    rects: [[-1.7, 26.2, 13.7, 39.4]],
    h: 6.6,
    wall: yellow,
    tile: 1.2,
    roofMat: slate,
    frame: '#8a2a2a',
    trim: 0x8a2a2a,
    floor: 'laminate',
    floorTint: 0xffdfb5,
    inside: 0xe8d6b4,
    doors: [
      { x: 3, z: 26.2, w: 1.6 },
      { x: 13.7, z: 32, w: 1.4 },
      { x: -1.7, z: 33.5, w: 1.6 },
    ],
    roofs: [{ r: [-1.7, 26.2, 13.7, 39.4], h: 3.3, axis: 'x', hip: 5.5 }],
  });
  bayesTrim(W, yellow, slate, stone);
  // rough stone base band and the corner chimney
  for (const [sx, ex, z] of [
    [-1.74, 2.12, 26],
    [3.88, 13.77, 26],
    [-1.74, 13.77, 39.59],
  ])
    box(scene, ex - sx, 0.706, 0.092, stone, (sx + ex) / 2, 0, z, 1.3);
  for (const [sz, ez] of [
    [26.2, 31.23],
    [32.77, 39.42],
  ])
    box(scene, 0.096, 0.7, ez - sz, stone, 13.88, 0, (sz + ez) / 2, 1.3);
  box(scene, 1.5, 9.4, 1.1, stone, 13.95, 0, 38.6, 1.6);
  solid(13.2, 38.05, 14.7, 39.15, 9.4);
  // single-storey sunroom wing on the west side
  W.sunroom = building({
    name: 'Bayes sunroom',
    rects: [[-6.7, 28.5, -1.7, 38.5]],
    h: 3.2,
    wall: yellow,
    tile: 1.2,
    roofMat: slate,
    frame: '#f2efe6',
    trim: 0x8a2a2a,
    floor: 'laminate',
    floorTint: 0xffdfb5,
    inside: 0xf1e6cc,
    doors: [
      { x: -1.7, z: 33.5, w: 1.6 },
      { x: -6.7, z: 35.5, w: 1.5 },
      { x: -6.7, z: 30, w: 0.316, rat: true },
    ],
    roofs: [{ r: [-6.7, 28.5, -1.7, 38.5], h: 1.5, axis: 'z', hip: 2.4 }],
  });
  W.eigen = building({
    name: 'Eigenspace',
    rects: [[-20.8, -21, -8.6, -5.5]],
    h: 5.6,
    wall: whiteSiding,
    tile: 1.2,
    roofMat: slate,
    floor: 'carpet',
    floorTint: 0x9aaac0,
    inside: 0xf2f3f0,
    doors: [
      { x: -11.5, z: -5.5, w: 1.6 },
      { x: -15.76, z: -5.5, w: 1.21 },
      { x: -8.6, z: -12, w: 0.316, rat: true },
    ],
    roofs: [{ r: [-20.8, -21, -8.6, -5.5], h: 2.8, axis: 'z' }],
  });
  // This is the auditorium air vent, backed by the boundary fence.
  // Its iron grille distinguishes it from the open passage at Bayes.
  const iron = flat(0x867865, { metalness: 0.25 });
  const duct = flat(0x1d1d1a);
  box(scene, 0.012, HOLE_H, 0.316, duct, -8.656, 0, -12);
  for (let i = 0; i < 5; i++)
    box(scene, 0.024, 0.009, 0.316, iron, -8.717, 0.038 + i * 0.022, -12).rotation.z = 0.36;
  solid(-8.73, -12.158, -8.65, -11.842, HOLE_H);
  // Single-storey wing along the small lawn. The side entrance and
  // projecting corner room follow the aerial view. Internal walls are estimated.
  W.gym = building({
    name: 'Gym',
    rects: [[-21, -5.5, -14.4, 3.19]],
    h: 3.03,
    wall: whiteSiding,
    tile: 1.2,
    roofMat: slate,
    floor: 'rubber',
    floorTile: 2.0,
    inside: 0xf4f2eb,
    doors: [
      { x: -14.4, z: -2.96, w: 1.35 },
      { x: -15.76, z: -5.5, w: 1.21 },
      { x: -15.76, z: 3.19, w: 1.14 },
    ],
    roofs: [{ r: [-21, -5.5, -14.4, 3.19], h: 1.54, axis: 'z' }],
  });
  W.studio = building({
    name: 'Corner room',
    rects: [[-21, 3.19, -12.67, 6.86]],
    h: 3.0,
    wall: whiteSiding,
    tile: 1.2,
    roofMat: slate,
    floor: 'laminate',
    floorTint: 0xf7d5b3,
    inside: 0xfffcf3,
    panoramic: true,
    doors: [
      { x: -15.76, z: 3.19, w: 1.14 },
      { x: -18.93, z: 6.86, w: 1.18 },
    ],
    roofs: [{ r: [-21, 3.19, -12.67, 6.86], h: 1.03, axis: 'z' }],
  });
  W.darwin = building({
    name: 'Darwin Den',
    rects: [[-20.5, 10, -8.1, 17.5]],
    h: 5.88,
    wall: mat('siding', 0xffffff),
    floor: 'laminate',
    inside: 0xfff6e8,
    doors: [
      { x: -8.1, z: 13.72, w: 1.34 },
      { x: -12, z: 17.5, w: 1.39 },
    ],
    tile: 1.13,
    roofMat: darkSlate,
    roofs: [{ r: [-20.5, 10, -8.1, 17.5], h: 2.62, axis: 'x', hip: 1.54 }],
  });
  const lat = flat(0xffffff, { map: T.lattice, alphaTest: 0.43, side: DS });
  W.cantor = building({
    name: 'Cantor Cottage',
    rects: [[-24.7, 19.2, -15.8, 26.8]],
    h: 3.2,
    wall: mat('stucco', 0xf5eedf),
    floor: 'parquet',
    doors: [
      { x: -15.8, z: 23, w: 1.45 },
      { x: -19.67, z: 26.8, w: 1.14 },
    ],
    roofMat: brownShingle,
    roofs: [{ r: [-24.7, 19.2, -15.8, 26.8], h: 1.9, axis: 'x', hip: 1.2 }],
  });
  building({
    name: 'Cantor rooms',
    floor: 'laminate',
    inside: 0xfffaec,
    doors: [{ x: -19.67, z: 26.8, w: 1.14 }],
    rects: [[-24.7, 26.8, -18.7, 32.6]],
    h: 3.0,
    wall: mat('stucco', 0xfaf8f2),
    windows: false,
  });
  slab(scene, -24.9, 26.6, -18.5, 32.8, 3.02, flat(0xf4f2ec));

  // ----- neighbours (backdrop) -----
  const nb = (r, h, wall, roofMat, axis) =>
    building({ name: 'n', rects: [r], h, wall, roofMat, roofs: axis ? [{ r, h: 2.2, axis, hip: 1.5 }] : [] });
  nb([-7, -15, 20.3, -5.9], 3.8, mat('stucco', 0xf4f2ec));
  slab(scene, -7.3, -15.3, 20.6, -5.6, 3.82, flat(0xdedcd4));
  nb([25.8, -33.4, 37, -16.6], 6, mat('stucco', 0xe8d8a8), slate, 'z');
  nb([-35.5, -6, -26.7, 6.4], 5.5, mat('siding', 0xa8b8b0, { rot: true }), slate, 'z');
  nb([-35.7, 23.7, -27.5, 43.5], 5.5, mat('stucco', 0xe0d0b0), darkSlate, 'z');
  nb([-7.2, 66, 12, 83], 5, mat('brick'));
  nb([-48, -2, -39, 10], 6, mat('siding', 0xd8b8a0, { rot: true }), slate, 'x');
  nb([62, -20, 80, 0], 9, mat('brick', 0xd0b8a8));
  nb([58, 20, 76, 44], 7, mat('stucco', 0xd9c8b8));
  nb([-40, 68, -22, 84], 6, mat('siding', 0xb8a888, { rot: true }), slate, 'x');
  nb([24, 68, 44, 86], 8, mat('stucco', 0xc9b898));
  nb([-30, -50, -10, -38], 6, mat('siding', 0xc0a090, { rot: true }), slate, 'x');
  nb([-60, 20, -44, 40], 6, mat('stucco', 0xd8d0c0), darkSlate, 'z');

  neighbourhood();
  // ----- perimeter -----
  const slat = mat('cedar', 0xa8a498, { rot: true }),
    white = mat('stucco', 0xf6f3ea);
  fence(-25.4, 8.1, -25.4, 48.6, 1.9, slat);
  fence(-25.4, 48.6, 17.4, 48.6, 1.9, slat);
  fence(-25.4, 8.1, -21, 8.1, 1.9, slat);
  fence(-21, 4.2, -21, 8.1, 1.9, slat);
  fence(-8.5, -5.6, 34.7, -5.6, 2.2, white, 0.2);
  fence(-8.5, -22, -8.5, -5.6, 2.2, white, 0.2, false);
  const E = [
    [34.7, -5.6],
    [31.7, 5.2],
    [31.0, 7.9],
    [20.7, 46.5],
    [17.4, 48.6],
  ];
  for (let i = 0; i < E.length - 1; i++) {
    const [ax, az] = E[i],
      [bx, bz] = E[i + 1],
      gate = i === 1,
      len = Math.hypot(bx - ax, bz - az),
      ang = -Math.atan2(bz - az, bx - ax);
    const m = new THREE.Mesh(
      boxGeo(len, gate ? 1.5 : 1.25, 0.06, 1),
      gate ? flat(0x24282c, { metalness: 0.6, roughness: 0.4 }) : lat,
    );
    m.position.set((ax + bx) / 2, gate ? 0.75 : 0.62, (az + bz) / 2);
    m.rotation.y = ang;
    m.castShadow = true;
    scene.add(m);
    if (!gate) {
      const h = new THREE.Mesh(boxGeo(len, 1.15, 0.6, 1.2), mat('grass', 0x4f7a3a));
      h.position.set((ax + bx) / 2 + 0.4, 0.57, (az + bz) / 2);
      h.rotation.y = ang;
      h.castShadow = h.receiveShadow = true;
      scene.add(h);
    }
    seg(ax, az, bx, bz);
  }
  for (const [x, z] of [
    [31.7, 5.2],
    [31.0, 7.9],
  ])
    box(scene, 0.45, 2.0, 0.45, stone, x, 0, z, 1);

  aumann(W, whiteboard);
  bayes(W);
  otherRooms(W, whiteboard);
  eigenspace(W, whiteboard);

  // ----- central courtyard -----
  courtyard(W, lat, stringLights);
  // raised cedar deck with a crawlspace only a rat fits under
  const deck = mat('deck', 0xe0b888);
  box(scene, 6, 0.15, 5, deck, -4.5, 0.25, 22, 1.4);
  solid(-7.5, 19.5, -1.5, 24.5, 0.4, 0.25).stair = true;
  box(scene, 0.4, 0.2, 2, deck, -1.3, 0, 22);
  solid(-1.5, 21, -1.1, 23, 0.2).stair = true;
  const sk = (x1, z1, x2, z2) => {
    quad(scene, x1, z1, x2, z2, 0, 0.26, lat, 0.4);
    solid(x1 - 0.04, z1 - 0.04, x2 + 0.04, z2 + 0.04, 0.26);
  };
  sk(-7.5, 19.5, -1.5, 19.5);
  sk(-7.5, 19.5, -7.5, 24.5);
  // Continue the skirting behind the step. The gap at the far end
  // remains the only way into the space under the deck.
  sk(-1.5, 19.5, -1.5, 24.5);
  sk(-7.5, 24.5, -5.096, 24.5);
  sk(-4.704, 24.5, -1.5, 24.5);
  const loose = box(scene, 0.444, 0.086, 0.032, flat(0xefeadf), -4.9, 0.162, 24.517);
  loose.rotation.z = -0.108;
  P('fern', -5.235, 24.638, { size: 0.253, collide: false });
  P('leaves', -4.581, 24.553, { size: 0.178, collide: false });
  furniture('lounge_chair', -5.6, 21, {
    size: 0.75,
    y: 0.4,
    rot: 1,
    paint: { carpet: 0xf1ead8, wood: 0xa8804f },
  });
  furniture('table_round', -4.2, 22.6, { size: 0.42, y: 0.4 });
  P('houseplant', -6.9, 23.9, { size: 1.1, y: 0.4, collide: false });
  solid(-7.064, 23.736, -6.736, 24.064, 0.83, 0.4);
  S.quorum = [-5.4, 21.4];
  S.deckHole = [-4.9, 25.1];
  whiteboard(16.4, 21.4, 3, T.whiteboard2);
  // the cluster of small cream sails over the courtyard
  const cp = (x, z, h = 3.4) => {
    post(x, z, h, 0.045, 0x8a8f95);
    return [x, h, z];
  };
  const c1 = cp(-0.6, 17.2),
    c2 = cp(6.2, 19.3, 3.8),
    c3 = cp(-0.4, 25.6, 3.1),
    c4 = cp(13.4, 19.2, 3.2),
    c5 = cp(12.6, 25.9, 3.9),
    c6 = cp(19.2, 25.6, 3.0),
    c7 = cp(-8.1, 26.0, 3.6),
    c8 = cp(-0.56, 3.2, 4.1),
    c9 = cp(-7.96, 7.6, 3.4),
    c10 = cp(-0.45, 10.4, 3.8);
  sail(c1, c2, c3, 0xf4ecd8);
  sail(c2, c4, c5, 0xf4ecd8);
  sail(c4, c6, c5, 0xefe2c4);
  sail(c3, c7, [-7.9, 3.3, 19.3], 0xf4ecd8);
  sail(c8, c9, c10, 0xf4ecd8);
  stringLights([c1, c2, c5], 0.35);
  stringLights([c3, c2, c4], 0.35);
  stringLights([c8, [-3.38, 3.95, 15.43], c1], 0.35);
  stringLights([c7, [-4.5, 3.0, 22], c1], 0.4);

  // ----- Rat Park (south-west lawn under the big sails) -----
  const pc = [-16, 6.4, 40.5];
  post(pc[0], pc[2], 6.5, 0.1, 0x55585c);
  const sp = [
    [-24.9, 33.6],
    [-16, 33.4],
    [-7.3, 33.8],
    [-7.2, 41],
    [-7.6, 48.1],
    [-16.5, 48.2],
    [-24.9, 47.8],
    [-25, 40.5],
  ].map(([x, z], i) => {
    post(x, z, i % 2 ? 4.4 : 3.3, 0.07, 0x55585c);
    return [x, i % 2 ? 4.4 : 3.3, z];
  });
  for (const i of [0, 2, 4, 6]) sail(pc, sp[i], sp[(i + 1) % 8]);
  for (const i of [1, 5]) sail([pc[0], 5.4, pc[2]], sp[i], sp[i + 1], 0xf0d27a);
  // LED video wall on a low stage
  box(scene, 1.8, 0.3, 8, mat('deck', 0x6a625a), -24.1, 0, 40.5, 1.5);
  solid(-25, 36.5, -23.2, 44.5, 0.3);
  box(scene, 0.25, 3.4, 7, flat(0x16181c, { roughness: 0.4 }), -24.95, 0.3, 40.5);
  solid(-25.1, 37, -24.8, 44, 3.7);
  W.wallScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.7, 3.1),
    new THREE.MeshBasicMaterial({ map: T.wallOff }),
  );
  W.wallScreen.position.set(-24.81, 2.0, 40.5);
  W.wallScreen.rotation.y = Math.PI / 2;
  scene.add(W.wallScreen);
  S.stage = [-23.9, 40.5];
  ratPark(W);
  W.lanternCols = [];
  for (const [x, z] of [
    [-22.3, 46.4],
    [-8.6, 45.6],
    [-19.2, 37.2],
  ]) {
    // tall woven lantern columns
    const c = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.24, 1.4, 12),
      W.garden.lamp(mat('cane', 0xffecc2, { emissive: 0xffc070, emissiveIntensity: 1.4 }), 0xcdbb9e),
    );
    c.position.set(x, 0.7, z);
    c.castShadow = true;
    scene.add(c);
    solid(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 1.4);
    W.lanternCols.push(c);
  }
  for (const [x, z] of [
    [-17.8, 44.2],
    [-10.9, 37.2],
  ]) {
    cyl(scene, 0.22, 0.22, 0.4, mat('bark', 0xc0a080), x, 0, z, 10);
    solid(x - 0.2, z - 0.2, x + 0.2, z + 0.2, 0.4);
  } // log stump tables
  stringLights([sp[0], pc, sp[4]], 0.6);
  stringLights([sp[2], pc, sp[6]], 0.6);
  stringLights([sp[1], pc, sp[5]], 0.5);
  stringLights([sp[7], pc, sp[3]], 0.5);
  // fenced nook between Darwin and Cantor: the gate has a rat-sized gap
  fence(-15.8, 18.8, -15.8, 19.2, 1.9, slat);
  for (let i = 0; i < 7; i++) {
    const y = [0.018, 0.022, 0.126, 0.151, 0.145, 0.061, 0.014][i];
    const m = box(scene, 0.108, 1.9 - y, 0.127, slat, -15.8, y, 17.964 + i * 0.128, 1.15);
    if (i === 2) m.rotation.x = -0.017;
  }
  P('leaves', -15.7, 18.055, { size: 0.147, collide: false });
  P('fern', -15.774, 18.73, { size: 0.202, collide: false });
  solid(-15.85, 17.9, -15.75, 18.8, 1.9, HOLE_H);
  solid(-15.85, 17.9, -15.75, 18.15, HOLE_H);
  solid(-15.85, 18.55, -15.75, 18.8, HOLE_H);
  solid(-15.85, 17.5, -15.75, 17.9, 1.9);
  fence(-25.4, 17.5, -20.5, 17.5, 1.9, slat);

  S.badgeNook = [-22.5, 0.04, 18.9];

  // ----- Bayes gardens -----
  fountain(W);
  S.koi = [4, 42.2];
  roseGarden(W);
  // white multi-globe lamp posts
  W.globes = [];
  const globePost = (x, z) => {
    post(x, z, 2.5, 0.05, 0xf2efe6);
    for (const [dx, dy] of [
      [0, 2.7],
      [-0.36, 2.35],
      [0.36, 2.35],
    ]) {
      const s = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 12, 8),
        W.garden.lamp(flat(0xf4f2ea, { emissive: 0xffe6b0, emissiveIntensity: 2.5, roughness: 0.24 }), 0x969fa2),
      );
      s.position.set(x + dx, dy, z);
      scene.add(s);
      W.globes.push(s);
    }
    box(scene, 0.76, 0.04, 0.04, flat(0xf2efe6), x, 2.2, z);
  };
  globePost(15.5, 43.4);
  globePost(26.78, 7.39);
  globePost(-9.2, 30);
  // fire-table nook on Bayes' east wall
  fireside(W, stringLights);
  // gas valve cage: white boundary wall with a rat-sized gap
  fence(22.6, 26.6, 22.6, 28.6, 1.9, white, 0.14);
  fence(20.9, 28.6, 22.6, 28.6, 1.9, white, 0.14);
  fence(20.9, 26.6, 22.6, 26.6, 1.9, white, 0.14);
  fence(20.9, 26.6, 20.9, 27.35, 1.9, white, 0.14);
  fence(20.9, 27.85, 20.9, 28.6, 1.9, white, 0.14);
  box(scene, 0.14, 1.9 - HOLE_H, 0.5, white, 20.9, HOLE_H, 27.6);
  P('fern', 20.742, 27.935, { size: 0.275, collide: false });
  P('leaves', 20.775, 27.269, { size: 0.169, collide: false });
  solid(20.83, 27.35, 20.97, 27.85, 1.9, HOLE_H);
  W.valve = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 14), flat(0xc0392b));
  W.valve.position.set(21.9, 0.25, 27.6);
  W.valve.rotation.y = Math.PI / 2;
  scene.add(W.valve);
  cyl(scene, 0.05, 0.05, 0.4, flat(0xd9b13b, { metalness: 0.5 }), 22.05, 0, 27.6, 8);
  S.valve = [21.6, 27.6];
  stringLights(
    [
      [13.9, 3.2, 27],
      [21.9, 2.4, 31.4],
      [13.9, 3.2, 38.4],
    ],
    0.4,
  );

  // ----- planting -----
  gardens();

  // Eigenspace lawn: orange benches and a green umbrella
  furniture('bench', -11.99, 2.68, { size: 1.78, fit: 'w', rot: 2, paint: { Wood: 0xf0a030 } });
  furniture('bench', -9.6, -1.6, { size: 1.78, fit: 'w', rot: 3, paint: { Wood: 0xf0a030 } });
  post(-11.4, -1.4, 2.5, 0.04, 0x8a8f95);
  const gu = new THREE.Mesh(new THREE.ConeGeometry(1.6, 0.45, 8), mat('linen', 0x8fa860, { side: DS }));
  gu.position.set(-11.4, 2.55, -1.4);
  gu.castShadow = true;
  scene.add(gu);
  stringLights(
    [
      [-14.3, 3.0, 4.2],
      [-11.4, 2.9, -1.4],
      [-8.6, 3.0, -5.4],
    ],
    0.3,
  );

  sleepingPlaces(W);
  // ----- string-light bulbs (one instanced mesh + one glow point cloud) -----
  W.bulbMat = W.garden.lamp(
    flat(0xffedc5, { emissive: 0xffdc92, emissiveIntensity: 2.72, roughness: 0.25 }),
    0x758389,
  );
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.042, 8, 6), W.bulbMat, bulbPts.length);
  const caps = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.014, 0.023, 0.054, 7),
    flat(0x302c28, { metalness: 0.24, roughness: 0.57 }),
    bulbPts.length,
  );
  const m4 = new THREE.Matrix4();
  bulbPts.forEach(([x, y, z], i) => {
    bulbs.setMatrixAt(i, m4.makeTranslation(x, y, z));
    caps.setMatrixAt(i, m4.makeTranslation(x, y + 0.059, z));
  });
  caps.receiveShadow = bulbs.receiveShadow = true;
  scene.add(bulbs, caps);
  const gg = new THREE.BufferGeometry();
  gg.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([...bulbPts.flat(), ...W.globes.flatMap((g) => g.position.toArray())], 3),
  );
  W.glow = new THREE.Points(
    gg,
    new THREE.PointsMaterial({
      map: T.glow,
      size: 0.9,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffc070,
      opacity: 0.547,
    }),
  );
  W.glow.visible = false;
  scene.add(W.glow);
  W.lamps = [
    [-16, 4.4, 40.5, 26],
    [-22.076, 3.943, 40.51, 6.85],
    [4, 3, 21.5, 20],
    [-4.2, 2.6, 12.2, 14],
    [18, 3, 32, 16],
    [8, 3, 44, 18],
    [26, 3.2, 7, 16],
    [-11, 3, -1, 14],
  ].map(([x, y, z, d]) => {
    const l = new THREE.PointLight(0xffb060, 0, d, 1.6);
    l.position.set(x, y, z);
    return l;
  });
  W.indoor = [
    [9.53, 2.28, 6.69, 13],
    [4.35, 2.109, 0.2, 11],
    [16.612, 2.108, 3.284, 11],
    [4.42, 2.144, 12.614, 11],
    [13.51, 2.171, 12.623, 11],
    [5.046, 2.06, 32.964, 13],
    [9.8, 2.3, 35.68, 11],
    [10.048, 2.285, 30.064, 11],
    [1.441, 2.37, 37.551, 9],
    [-14.7, 2.406, -15, 14],
    [-14.49, 2.29, -7.89, 8],
    [-17.78, 2.42, -2.41, 8],
    [-17.68, 2.35, 1.22, 7],
    [-15.19, 2.24, 5.0, 7],
    [-11.14, 2.29, 13.45, 7],
    [-21.68, 2.17, 29.79, 8],
    [-4.2, 2.14, 33.5, 8],
    [-16.4, 2.132, 14.5, 9],
    [-20.444, 2.119, 23.05, 10],
  ].map(([x, y, z, d]) => {
    const l = new THREE.PointLight(0xffe2b8, 5, d, 1.4);
    l.position.set(x, y, z);
    l.userData.room = buildings.find((b) => b.enter && b.contains(x, z));
    l.userData.garden = l.userData.room === W.bayes || l.userData.room === W.sunroom;
    return l;
  });

  // Small battery light under the deck. It works during the outage too.
  const workLamp = new THREE.PointLight(0xffdb9c, 1.1, 1.38, 1.6);
  workLamp.position.set(-5.144, 0.199, 21.749);
  W.sources = [...W.lamps, ...W.indoor, workLamp];
  lightTables(W);

  W.setLights = (on) => {
    W.lightsOn = on;
    W.garden.switchPower(on);
    W.glow.visible = on;
    W.setWall(W.wallRequested);
    W.setNight(W.night || 0);
  };
  // k: 0 by day .. 1 after dark; scales the practical lights and lit windows
  W.setNight = (k) => {
    W.night = k;
    canvasLight(k);
    W.lamps.forEach((l) => (l.intensity = W.lightsOn ? 6 + 23 * k : 0));
    W.winMats.forEach((m) => m.emissive.setScalar(k * k * 0.39));

    W.indoor.forEach((l) => {
      const { room, garden } = l.userData;
      l.intensity = garden && !W.lightsOn ? 0 : (room === W.aumann ? 12.6 : 9) + k * 12;
    });
    W.glow.material.size = 0.31 + k * 0.22;
  };
  W.setWall = (on) => {
    W.wallRequested = !!on;
    W.wallScreen.material.map = W.lightsOn && on ? T.wallOn : T.wallOff;
  };
  W.setLights(false);

  return W;
}

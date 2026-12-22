// There was room for one inch of sea in the letterbox. Around the
// inside of a little paper tube there is room for two more people.
import {
  T,
  at,
  mat,
  rod,
  egg,
  ring,
  flat,
  paint,
  brass,
  shade,
  dice,
  canvasTex,
  clamp,
  laid,
} from './shore-art.js';
import { actor } from './events/stage.js';
import { dialog } from './hud.js';
import { camera } from './engine.js';

const { PI, sin, cos, atan2, tan, atan, min, max, hypot, exp } = Math;
const X = 25.764,
  Z = 21.339,
  r = 0.196;
const rise = (a, b, t) => clamp((t - a) / (b - a));
const smooth = (a, b, t) => {
  const v = rise(a, b, t);
  return v * v * (3 - 2 * v);
};
const shot = ([x, y, z], [u, h, v], angle, adapt = 1.017) => ({
  eye: new T.Vector3(x, y, z),
  focus: new T.Vector3(u, h, v),
  fov: min(112, (360 / PI) * atan(tan((angle * PI) / 360) * max(1, adapt / camera.aspect))),
});
const wide = () => shot([24.754, 0.55, 20.658], [25.811, 0.161, 21.333], 41);
const meet = () => shot([25.512, 0.199, 21.017], [25.775, 0.046, 21.354], 46);
const pair = () => shot([25.377, 0.194, 21.458], [25.764, 0.056, 21.344], 43);
const pocket = () => shot([25.801, 0.177, 21.331], [25.635, 0.012, 21.339], 36, 1.27);
const hand = () => shot([25.896, 1.164, 21.351], [25.524, 0.04, 21.339], 43, 1.463);
const dome = () => shot([25.694, 0.891, 21.346], [25.773, 0.097, 21.343], 45, 1.116);
const real = () => shot([25.803, 0.151, 21.347], [25.555, 0.14, 21.344], 64, 0.819);
const child = () => shot([25.626, 0.106, 21.314], [25.799, 0.039, 21.42], 57, 0.972);

function miniature(s) {
  const catAtEnd = !!s.negative[0]?.[4];
  return paint(
    'panoramic-stamp' + Number(catAtEnd),
    1110,
    328,
    (c, w, h) => {
      const r = dice(11350);
      c.fillStyle = '#f4e3be';
      c.fillRect(0, 0, w, h);
      const sky = c.createLinearGradient(0, 0, 0, 183);
      sky.addColorStop(0, '#a4b8c4');
      sky.addColorStop(1, '#e3d3ac');
      c.fillStyle = sky;
      c.fillRect(29, 29, w - 58, h - 88);
      c.fillStyle = '#486c71';
      c.fillRect(29, 138, w - 58, 53);
      for (let i = 0; i < 42; i++) {
        c.fillStyle = i % 2 ? '#c8b586' : '#37505a';
        c.fillRect(39 + 982 * r(), 143 + r() * 38, 12 + 66 * r(), 2);
      }
      c.strokeStyle = '#5c5553';
      c.lineWidth = 3;
      c.fillStyle = '#524c47';
      c.fillRect(163, 114, 775, 6);
      c.beginPath();
      c.moveTo(158, 114);
      c.quadraticCurveTo(274, 81, 405, 45);
      c.quadraticCurveTo(605, 157, 807, 45);
      c.quadraticCurveTo(852, 83, 945, 115);
      c.stroke();
      for (const u of [405, 807]) c.fillRect(u, 37, 7, 111);
      c.fillStyle = '#a77b4c';
      c.fillRect(29, 175, w - 58, 92);
      const ellipse = (x, y, w, h) => {
        c.beginPath();
        c.ellipse(x, y, w, h, 0, 0, 2 * PI);
        c.fill();
      };
      const names = catAtEnd ? [6, 4, 2, 0, 1, 3, 5] : [5, 4, 2, 0, 1, 3, 6];
      const position = [548, 666, 441, 804, 301, 119, 988];
      for (const [i, k] of names.entries()) {
        const x = i === 0 ? 119 : i === 6 ? 988 : position[k];
        const t = k === 0 || k === 4 || k === 5;
        c.fillStyle = '#713f33';
        c.fillRect(x - 44, 198, 88, 68);
        c.fillStyle = i % 2 ? '#935441' : '#49534c';
        ellipse(x, 196, 44, 12);
        c.save();
        c.translate(x, 197);
        c.fillStyle = ['#282a2a', '#8e8582', '#70432e', '#684836', '#524e4f', '#b2683f', '#573e34'][k];
        if (t) {
          const f = k === 5 ? 1 : 0.746;
          c.scale(f, f);
          ellipse(0, -46, 21, 45);
          ellipse(0, -84, 26, 24);
          for (const s of [-1, 1]) {
            ellipse(s * 11, -14, 7, 19);
            c.beginPath();
            c.moveTo(s * 22, -95);
            c.lineTo(s * 24, -118);
            c.lineTo(s * 6, -99);
            c.fill();
          }
          c.fillStyle = k === 0 ? '#cf863c' : k === 4 ? '#3875b8' : '#4d8881';
          c.fillRect(-19, -67, 38, 6);
        } else {
          ellipse(0, -23, 23, 26);
          ellipse(0, -11, 17, 14);
          ellipse(-14, -47, 8, 11);
          ellipse(14, -47, 8, 11);
          if (k === 1) {
            c.fillStyle = '#b5331f';
            c.fillRect(-24, -32, 48, 9);
            c.fillRect(18, -29, 21, 7);
          }
        }
        c.restore();
      }
      c.fillStyle = '#624f3a';
      c.font = 'italic bold 33px Alegreya,Georgia,serif';
      c.fillText('Apricot Pier', 39, 307);
      c.textAlign = 'right';
      c.font = 'italic 27px Alegreya,Georgia,serif';
      c.fillText('One inch of sea. Any length.', w - 41, 307);
      for (let i = 0; i < 10077; i++) {
        c.fillStyle = i % 2 ? '#f8ecda15' : '#61544711';
        c.fillRect(w * r(), h * r(), r() * 6, 1 + r());
      }
    },
    0.476,
  );
}
function reader(parent, older) {
  const group = at(0, 0, 0, 0, parent);
  const who = actor(group, 'rat');
  const scale = older ? 0.921 : 0.686;
  who.group.scale.setScalar(scale);
  who.mesh.material.color.setRGB(...(older ? [2.167, 1.957, 1.819] : [3.129, 2.797, 2.622]));
  who.mesh.material.emissiveMap = who.mesh.material.map;
  who.mesh.material.emissive.setRGB(0.606, 0.524, 0.462);
  who.mesh.material.needsUpdate = true;
  const bow = at(0, 0.058, 0.031, 0, who.group);
  const silk = flat(older ? 0x23656b : 0xa76124);
  ring(bow, 0, 0, 0, 0.026, 0.0031, silk, true, 14).rotation.x = -0.403;
  if (older) {
    for (const s of [-1, 1]) egg(bow, -0.026, 0.012 + s * 0.006, 0.006 * s, 0.004, 0.007, 0.009, silk, 7);
    egg(bow, -0.027, 0.012, 0, 0.003, 0.004, 0.004, brass(), 6);
  }
  let angle = -PI * 0.5;
  const curl = [0.499, 0.411, 0.323, 0.213, 0.145, 0.139, 0.123];
  return (t, dt, u, v, to, atZ, fold) => {
    const next = atan2(to - u, atZ - v) * (1 - fold) + (-PI * 0.5 + 0.075 * sin(t * 0.459)) * fold;
    const k = atan2(sin(next - angle), cos(next - angle));
    angle += k * min(1, dt * 6.16);
    who.set(u, 0.017, v, angle, dt, 0, 0, 0.017, 0.083 * sin(t * 0.716) + 0.212 * k);
    // Tuck the tail in as the paper curls around the two children.
    const bones = who.mesh.skeleton.bones;
    for (let j = 0; j < curl.length; j++) bones[j + 3].rotation.y += curl[j] * fold * (older ? -1 : 1);
    bones[2].rotation.x += 0.113 * fold;
  };
}
function fold(parent, material) {
  const geom = new T.PlaneGeometry(1, 1, 58, 1);
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  const front = material.clone();
  front.side = T.DoubleSide;
  front.transparent = false;
  const piece = new T.Mesh(geom, front);
  piece.frustumCulled = false;
  piece.castShadow = false;
  parent.add(piece);
  const L = r * 2 * PI;
  const height = L * 0.267;
  const hold = (angle, t) => {
    const open = smooth(0, 0.32, angle);
    const wrap = 0.00001 + 0.99999 * smooth(0.231, 1, angle);
    const b = PI * 0.5 * open;
    const flex = 0.0047 * sin(t * 1.587) * open;
    for (let j = 0; j < pos.count; j++) {
      const q = uv.getX(j),
        k = uv.getY(j);
      const u = 2 * PI * (q - 0.5) * wrap;
      const rise = height * k;
      const z = (-sin(u) * r) / wrap;
      const x = -r + ((1 - cos(u)) * r) / wrap;
      const soft = flex * (0.57 + cos(u)) * k;
      pos.setXYZ(j, x - rise * cos(b) + soft, 0.024 + rise * sin(b), z);
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
  };
  return { hold, piece };
}
function house(ctx, material) {
  const group = at(X, 0, Z, 0, ctx.group);
  const sister = reader(group, true),
    brother = reader(group, false);
  const paper = fold(group, material);
  // The exposed area is exactly an inch high, with the cream margin
  // of the print left on for the children to hold.
  const stamp = laid(group, -0.135, 0.021, 0, 0.129, 0.038, material, 0.5 * PI);
  shade(group, 0, 0.018, 0, 0.623, 0.446, 0.224);
  const pencil = at(0.053, 0.028, 0.024, 0.581, group);
  const red = mat('stucco', 0x96271c);
  cylPencil();
  function cylPencil() {
    rod(pencil, [-0.054, 0.002, 0], [0.069, 0.002, 0], 0.0054, red);
    rod(pencil, [0.069, 0.002, 0], [0.087, 0.002, 0], 0.004, flat(0xc79459));
    rod(pencil, [0.087, 0.002, 0], [0.093, 0.002, 0], 0.0023, flat(0x172631));
  }
  return {
    group,
    picture(material) {
      stamp.material = material;
      paper.piece.material.copy(material);
      paper.piece.material.side = T.DoubleSide;
      paper.piece.material.transparent = false;
      paper.piece.material.needsUpdate = true;
    },
    update(dt, t, angle, at, visible) {
      group.visible = visible;
      if (!visible) return;
      const turn = smooth(0.063, 0.781, angle);
      const x = (0.034 + 0.013 * sin(t * 0.397)) * (1 - turn) - 0.014 * turn;
      const z = 0.086 - 0.018 * turn;
      sister(t, dt, x, -z, at === 2 ? 0.023 : -0.211, at === 2 ? 0.111 : -0.063, turn);
      brother(t, dt, 0.021 - 0.015 * turn, z, at === 1 ? 0.041 : -0.193, at === 1 ? -0.134 : 0.114, turn);
      pencil.visible = ctx.state.caption === 'water';
      paper.hold(angle, t);
    },
  };
}

export function letterbox(ctx, gate) {
  let visit = null,
    old = null,
    angle = 0,
    goal = 0,
    script = null;
  let stored = '',
    stamp = null;
  const key = () => JSON.stringify(ctx.state.negative);
  const pending = () => ctx.state.iris === 8 && !ctx.state.complete;
  function ready(material) {
    if (material) {
      const src = material.map.image;
      if (!stamp) {
        stamp = material.clone();
        stamp.map = canvasTex(src.width, src.height, () => {});
        stamp.map.wrapS = stamp.map.wrapT = T.ClampToEdgeWrapping;
      }
      stamp.map.image.getContext('2d').drawImage(src, 0, 0);
      stamp.map.needsUpdate = true;
      stored = key();
    }
    const photo = stamp && stored === key() ? stamp : miniature(ctx.state);
    gate.picture(photo);
    if (!visit) visit = house(ctx, photo);
    else if (old !== photo) visit.picture(photo);
    old = photo;
  }
  function scriptFor(s) {
    const item = {
      water: [
        ['The girl', 'The whole back of it. You’ve left us an acre.', pair, 0],
        ['Her brother', 'I can do the boats. Will you do the people?', meet, 0],
        ['The girl', 'I’m doing you. Keep the end still.', hand, 0],
      ],
      debt: [
        ['Her brother', 'Are these for us?', meet, 0],
        ['The girl', 'Two tickets. “Front of basket. No charge. Hold on to the handle.”', hand, 0],
        ['Her brother', 'I don’t mind which end as long as I can see you.', pair, 0],
      ],
      together: [
        ['The girl', '“We’ll wait by the palm until you’ve both got here.”', pair, 0],
        ['Her brother', 'Suppose we’re late again.', meet, 0],
        ['The girl', 'Then we’ll already be here. I know where the palm is.', pair, 0],
      ],
    };
    return [
      [
        'Telegraph',
        'There are two small people waiting under the palm. One is quite prepared to stay the night.',
        wide,
        0,
      ],
      ['The girl', 'Did you remember?', pair, 0],
      ['Her brother', 'Two of them! There’s a little one for the letterbox.', pocket, 0],
      ['Her brother', s.negative[0]?.[4] ? 'That’s a rat.' : 'That’s a cat.', meet, 0],
      ['The girl', 'Wait. Go on along it.', hand, 0],
      ['Her brother', s.negative[0]?.[4] ? 'That’s a cat.' : 'That’s a rat.', hand, 0],
      ['The girl', 'Same one.', pair, 0],
      ...(item[s.caption] ?? item.together),
      ['Her brother', 'Hold it up a minute.', hand, 0.33],
      ['The girl', 'You’ll lose the ends.', hand, 0.33],
      ['Her brother', 'I want the ends to touch.', dome, 1],
      ['Under the palm', 'The cat and the rat sit down beside each other.', dome, 1],
      ['Her brother', 'That’s better.', child, 1],
      ['The girl', 'We’re in it.', real, 1],
      ['The sea', 'For a little while, nobody is left on the other side of the glass.', dome, 1],
    ];
  }
  function show(lines, done) {
    ctx.clear();
    script = lines;
    ctx.say(
      lines.map(([n, text]) => [n, text]),
      () => {
        script = null;
        done?.();
      },
    );
  }
  function deliver(material) {
    if (!ctx.active) ctx.follow();
    ready(material);
    goal = angle = 0;
    show(scriptFor(ctx.state), () => {
      ctx.state.complete = true;
      ctx.state.away = false;
      angle = goal = 1;
      ctx.save();
      ctx.leave();
    });
  }
  function again() {
    if (!ctx.active) ctx.follow();
    ready();
    show(
      [
        [
          'Her brother',
          'I’ve got it so when you go out through one end you can come in through the other.',
          dome,
          1,
        ],
        ['The girl', 'Somebody told us you can really do that.', child, 1],
        ['The girl', 'At next Saturday’s picnic will you show us?', real, 1],
      ],
      () => ctx.leave(),
    );
  }
  return {
    deliver,
    pending,
    use(depart) {
      if (pending()) {
        deliver();
        return true;
      }
      if (!ctx.state.complete) return false;
      ctx.ask(
        'The Saturday van',
        'There are two small people reading a letter where Tuck left the basket.',
        [
          ['visit', 'See what they’ve made'],
          ['ride', 'Catch a lift to the pier'],
          ['later', 'Let them read'],
        ],
        (id) => {
          if (id === 'visit') again();
          if (id === 'ride') depart();
        },
      );
      return true;
    },
    reset() {
      script = null;
      if (visit) visit.group.visible = false;
      angle = goal = ctx.state.complete ? 1 : 0;
      if (!ctx.state.complete) gate.reset();
      if (ctx.state.complete) ready();
    },
    get frame() {
      return script && dialog.open ? script[dialog.index]?.[2]?.() : null;
    },
    update(dt, t) {
      if (!visit) return;
      const p = ctx.P.pos;
      const visible = !!(script || ctx.state.complete) && hypot(p.x - X, p.z - Z) < 9.842;
      const item = script && dialog.open ? script[dialog.index] : null;
      if (item) goal = item[3];
      angle += (goal - angle) * (1 - exp(-dt * 4.81));
      const who = item?.[0] === 'Her brother' ? 2 : item?.[0] === 'The girl' ? 1 : 0;
      visit.update(dt, t, angle, who, visible);
    },
  };
}

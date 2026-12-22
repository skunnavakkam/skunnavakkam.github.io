// A kite, its string and the light at its centre occupy a single measured
// position, from the sighting across the court all the way to the peg.
import { THREE as T, flat, box, canvasTex } from './engine.js';
import { arc, at, mesh, rod } from './details.js';
import { glimmer } from './optics.js';
import { fromKite } from './parallax.js';
const { PI, sin, cos } = Math;

function sail(g) {
  const bone = flat(0xc69a63),
    cream = flat(0xffdb98);
  const tex = canvasTex(512, 768, (c, w, h) => {
    c.fillStyle = '#97382e';
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#e78a39';
    c.beginPath();
    c.moveTo(256, 0);
    c.lineTo(260, 240);
    c.lineTo(512, 240);
    c.fill();
    c.beginPath();
    c.moveTo(0, 240);
    c.lineTo(260, 240);
    c.lineTo(256, 768);
    c.fill();
    for (const [r, col] of [
      [188, '#ffdc83'],
      [172, '#1e625f'],
      [113, '#ef9b4d'],
      [110, '#b63a24'],
    ]) {
      c.fillStyle = col;
      c.beginPath();
      c.arc(256, 262, r, 0, PI * 2);
      c.fill();
    }
    c.translate(256, 262);
    c.fillStyle = '#ffe9a8';
    for (let i = 0; i < 14; i++) {
      c.beginPath();
      c.moveTo(-8, 119);
      c.lineTo(0, 159);
      c.lineTo(8, 119);
      c.closePath();
      c.fill();
      c.rotate(PI / 7);
    }
    c.fillStyle = '#f3c572';
    c.fillRect(-5, -271, 10, 785);
    c.fillRect(-260, -27, 520, 10);
    c.fillStyle = '#efd195';
    c.beginPath();
    c.arc(0, 0, 85, 0, 2 * PI);
    c.fill();
    c.fillStyle = '#474131';
    c.beginPath();
    c.arc(32, -10, 69, 0, 2 * PI);
    c.fill();
    c.font = 'italic bold 44px Georgia';
    c.fillStyle = '#ffe6a6';
    c.fillText('M', -22, 252);
  });
  const paper = new T.MeshStandardMaterial({
    map: tex,
    side: T.DoubleSide,
    roughness: 0.82,
    emissiveMap: tex,
    emissive: 0xffc580,
    emissiveIntensity: 0.3,
  });
  const geo = new T.BufferGeometry();
  const p = [0, 0.287, 0, -0.32, 0, 0, 0, -0.547, 0, 0.32, 0, 0, 0, 0, 0.075];
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute([0.5, 1, 0, 0.688, 0.5, 0, 1, 0.688, 0.5, 0.688], 2));
  geo.setIndex([1, 4, 0, 0, 4, 3, 3, 4, 2, 2, 4, 1]);
  geo.computeVertexNormals();
  mesh(g, geo, paper);
  for (let i = 0; i < 4; i++) {
    rod(g, p.slice(i * 3, i * 3 + 3), p.slice(((i + 1) % 4) * 3, ((i + 1) % 4) * 3 + 3), 0.0056, cream);
    rod(g, p.slice(i * 3, i * 3 + 3), [0, 0, 0.069], 0.0068, bone);
  }
  const trim = at(0, 0, 0, 0, g);
  const fabric = flat(0xdb5d31);
  for (const s of [1, -1]) {
    const cord = [[0, -0.523, 0]];
    for (let i = 1; i < 6; i++) {
      const q = [0.054 * s + 0.119 * sin(i * 1.54 + s), -0.54 - i * 0.184, -0.285 * i];
      cord.push(q);
      const bow = box(trim, 0.107, 0.043, 0.016, i % 2 ? fabric : cream, ...q);
      bow.rotation.y = 0.672 * sin(i + s);
      bow.rotation.x = 0.766;
    }
    arc(trim, cord, 0.0047, bone, 18);
  }
  g.userData.trim = trim;
  return g;
}
const axle = new T.Vector3(7.68, 9.169, 6.762);
// Mounted after the supports are batched. The same light appears through
// the paired optical instruments. The string slackens when reeled in.
export function flyer() {
  return (g) => {
    const cloth = sail(at(0, 0, 0, 0, g));
    const flare = glimmer(g, 0xffebc6, 4, 0.663);
    const beacon = mesh(
      cloth,
      new T.SphereGeometry(0.048, 10, 8),
      flat(0xffe9ab, { emissive: 0xffd598, emissiveIntensity: 1.8 }),
      0,
      0,
      0.097,
    );
    const line = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xdec9a8 }));
    const pos = new T.Float32BufferAttribute(new Float32Array(21 * 3), 3);
    line.geometry.setAttribute('position', pos);
    line.frustumCulled = false;
    g.add(line);
    const peg = new T.Vector3(5.622, 8.947, 6.941);
    let amount, base;
    return (dt, t, on, data) => {
      if (!on) return;
      const progress = data.decisions.furled
        ? 1
        : data.episode === 32
          ? T.MathUtils.clamp(Number(data.work.turn) || 0, 0, 12) / 12
          : 0;
      if (!dt || !base || base.seed !== data.seed) {
        amount = progress;
        base = { seed: data.seed, ...fromKite(data) };
      }
      const { point, color } = base;
      amount = T.MathUtils.damp(amount, T.MathUtils.clamp(progress, 0, 1), 2.1, dt);
      const vision = data.episode === 31 && data.stage === 2;
      const level = data.episode > 31;
      flare.visible = !vision && amount < 0.96;
      flare.material.color.set(color);
      const high = 1 - amount;
      cloth.position.copy(point).lerp(peg, amount);
      cloth.position.y += 0.728 * sin(amount * PI);
      cloth.rotation.order = 'YXZ';
      cloth.rotation.y = -1.224 + 0.108 * sin(2 * t) * high;
      cloth.rotation.x = -1.539 * amount - 0.366 * high;
      cloth.userData.trim.scale.z = high + 0.003;
      cloth.rotation.z = 0.197 * high * cos(1.582 * t);
      const show = level || data.stage > 3;
      cloth.visible = line.visible = show;
      beacon.visible = flare.visible;
      flare.position.copy(cloth.position);
      if (show) {
        for (let i = 0; i <= 20; i++) {
          const f = i / 20,
            a = 1 - f;
          pos.setXYZ(
            i,
            axle.x * a + cloth.position.x * f + 0.068 * sin(f * PI) * sin(2 * t + f * 3) * high,
            axle.y * a + cloth.position.y * f - (0.287 * high + 0.136) * sin(PI * f),
            axle.z * a + cloth.position.z * f,
          );
        }
        pos.needsUpdate = true;
      }
    };
  };
}

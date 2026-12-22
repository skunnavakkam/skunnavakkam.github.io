// Optical instruments borrow the camera and controls only while an eye
// touches the lens. The sight lines and the stars are in world space.
import { THREE as T, canvasTex, camera, sfx } from './engine.js';
import { cam } from './camera.js';

const { PI, cos, sin, atan2, hypot } = Math;
const deg = PI / 180;
const { clamp } = T.MathUtils;
export const fromAngles = (x, y) =>
  new T.Vector3(sin(x * deg) * cos(y * deg), sin(y * deg), -cos(x * deg) * cos(y * deg));
export const bearing = (dir) => [atan2(dir.x, -dir.z) / deg, atan2(dir.y, hypot(dir.x, dir.z)) / deg];
export function eyepiece({ eye, az, alt, span, name, view, ranges, graticule, info, leave }) {
  const scope = document.getElementById('scope'),
    paper = document.getElementById('etching'),
    g = paper.getContext('2d');
  const box = scope.querySelector('#sighting');
  box.querySelector('b').textContent = name;
  const measure = box.querySelector('span');
  const frame = { eye, focus: new T.Vector3(), fov: span };
  let x = az,
    y = alt;
  let last;
  const draw = (force = false) => {
    const next = info?.(x, y) ?? x.toFixed(1) + '°   /   ' + (y >= 0 ? '+' : '') + y.toFixed(1) + '°';
    if (!force && last === next) return;
    last = next;
    measure.textContent = next;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, 960, 960);
    g.translate(480, 480);
    g.shadowColor = '#0a191c';
    g.shadowBlur = 2;
    g.strokeStyle = '#f7e2aa';
    g.fillStyle = '#f7e2aa';
    g.globalAlpha = 0.82;
    const circle = (r, w) => {
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, r, 0, 2 * PI);
      g.stroke();
    };
    circle(468, 2);
    for (let i = 0; i < 120; i++) {
      g.fillRect(-1, i % 5 ? 454 : 438, i % 5 ? 1.5 : 3.2, i % 5 ? 10 : 26);
      g.rotate(PI / 60);
    }
    g.globalAlpha = 0.92;
    const radius = 36;
    circle(radius, 2);
    for (let i = 0; i < 4; i++) {
      g.fillRect(-1, radius + 4, 2, 118);
      g.fillRect(-1, 305, 2, 128);
      for (let k = 1; k <= 4; k++) g.fillRect(-7, radius + k * 24, 14, 2);
      g.rotate(PI / 2);
    }
    g.beginPath();
    g.arc(0, 0, 2.35, 0, 2 * PI);
    g.fill();
    if (graticule) graticule(g, x, y);
  };
  const refresh = () => {
    const aspect = camera.aspect;
    frame.fov = aspect >= 1 ? span : (2 * Math.atan(Math.tan(0.5 * deg * span) / aspect)) / deg;
    frame.focus.copy(eye).addScaledVector(fromAngles(x, y), 24);
    view?.(x, y);
    draw();
    return frame;
  };
  function change(dx, dy) {
    x = clamp(x + dx, ranges[0], ranges[1]);
    y = clamp(y + dy, ranges[2], ranges[3]);
  }
  const glass = {
    frame: refresh,
    get az() {
      return x;
    },
    get alt() {
      return y;
    },
    key(code) {
      if (['KeyV', 'KeyF', 'Escape', 'KeyG', 'KeyT', 'KeyM', 'KeyB', 'KeyP', 'KeyN'].includes(code)) {
        glass.clear();
        return !['KeyM', 'KeyB', 'KeyP', 'KeyN'].includes(code);
      }
      return code !== 'KeyE';
    },
    drag(dx, dy) {
      if (dx || dy) change(dx * span * 0.45, -dy * span * 0.45);
    },
    move(axes, dt) {
      const step = span * (axes.creep ? 0.133 : axes.run ? 0.64 : 0.35) * dt;
      change(axes.x * step, -axes.z * step);
    },
    mark() {
      draw(true);
      sfx.pick();
    },
    blank() {
      measure.textContent = 'Clear sky  ·  ' + x.toFixed(1) + '°   /   ' + y.toFixed(1) + '°';
      const bearingNow = measure.textContent;
      setTimeout(() => {
        if (cam.device === glass && measure.textContent === bearingNow) draw(true);
      }, 1450);
    },
    clear() {
      if (cam.device !== glass) return;
      cam.device = null;
      scope.hidden = true;
      document.body.classList.remove('sighting');
      leave?.();
    },
  };
  cam.device?.clear();
  cam.device = glass;
  scope.hidden = false;
  document.body.classList.add('sighting');
  refresh();
  draw(true);
  return glass;
}
const flares = new Map();
function flare(points) {
  if (!flares.has(points))
    flares.set(
      points,
      canvasTex(128, 128, (g) => {
        g.translate(64, 64);
        const glow = g.createRadialGradient(0, 0, 0, 0, 0, 62);
        for (const [u, c] of [
          [0, '#ffffff'],
          [0.08, '#fff'],
          [0.144, '#fff9'],
          [0.34, '#fff4'],
          [1, '#fff0'],
        ])
          glow.addColorStop(u, c);
        g.fillStyle = glow;
        g.fillRect(-64, -64, 128, 128);
        g.fillStyle = '#ffffffc0';
        for (let k = 0; k < points; k++) {
          g.rotate((2 * PI) / points);
          g.beginPath();
          g.moveTo(-2.6, 0);
          g.lineTo(0, k % 2 ? 34 : 46);
          g.lineTo(2.6, 0);
          g.fill();
        }
      }),
    );
  return flares.get(points);
}
export function glimmer(g, color, points, size) {
  const material = new T.SpriteMaterial({
    map: flare(points),
    color,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const ray = new T.Sprite(material);
  g.add(ray);
  ray.scale.set(size, size, 1);
  return ray;
}

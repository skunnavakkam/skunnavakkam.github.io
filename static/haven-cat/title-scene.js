// A miniature stage, independent of the clock, position and light switches in
// the saved game. The distant courtyard was photographed in the game at dusk.
import { THREE as T, renderer, tex, box, mat, model } from './engine.js';
import { makeCritter } from './critter.js';
import { sfx } from './sound.js';
import { makeLumen } from './magic.js';
import { contactShadow } from './shadows.js';
const { sin, cos } = Math;
export function titleScene() {
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(39, 1, 0.025, 7);
  const backdrop = tex('terrace_d');
  backdrop.wrapS = backdrop.wrapT = T.ClampToEdgeWrapping;
  scene.background = backdrop;
  const cat = makeCritter('cat');
  const pivot = new T.Group();
  pivot.add(cat.group);
  pivot.rotation.y = -1.059;
  pivot.position.y = 0.0015;
  scene.add(pivot);
  const shadow = contactShadow(scene);
  const pose = { bodies: { cat }, form: 'cat', group: pivot, yaw: pivot.rotation.y };
  const moth = makeLumen(scene).group;
  moth.scale.setScalar(0.175);
  const fire = moth.children.find((c) => c.isLight);
  fire.intensity = 0.033;
  fire.distance = 0.49;
  const glow = moth.children.find((c) => c.isSprite);
  glow.scale.set(1.53, 1.53, 1);
  const stage = new T.Group();
  scene.add(stage);
  stage.rotation.y = 0.064;
  const wood = mat('woodtable', 0xae7d5c, { rough: 0.66 });
  for (let i = -2; i < 3; i++) box(stage, 4, 0.067, 0.131, wood, 0, -0.067, 0.133 * i, 1.41);
  box(stage, 4, 0.026, 0.648, mat('oak', 0x9f7454), 0, -0.093, 0, 1.42);
  const blooms = model('roses', 0.396);
  blooms.position.set(0.447, -0.193, -0.341);
  stage.add(blooms);
  const key = new T.DirectionalLight(0xffdca9, 2.95);
  key.position.set(-0.54, 1.24, 1.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -0.72, right: 0.7, top: 0.73, bottom: -0.69, near: 0.1, far: 4 });
  key.shadow.normalBias = 0.0009;
  key.shadow.bias = -0.00012;
  const sun = new T.DirectionalLight(0xffbf5f, 3.72);
  sun.position.set(0.89, 1.29, -1);
  const edge = new T.DirectionalLight(0x87b6fb, 1.11);
  edge.position.set(-0.87, 0.27, -0.45);
  const sky = new T.HemisphereLight(0xa8c8ff, 0x92614d, 0.83);
  scene.add(key, sky, sun, edge);
  let w = 0,
    h = 0,
    t = 0.67,
    interest = 0,
    blink = 0,
    attention = 0;
  const ray = new T.Raycaster();
  function greet(x, y, animate) {
    if (animate && blink > 0) return;
    ray.setFromCamera({ x: x * 2 - 1, y: 1 - 2 * y }, camera);
    cat.mesh.computeBoundingSphere();
    if (!ray.intersectObject(cat.mesh, false).length) return;
    if (animate) {
      blink = 1.65;
      cat.call();
    }
    sfx.meow();
  }
  function glance(x) {
    interest = Math.min(1, Math.max(-1, (x - 0.5) * 2.28));
  }
  function frame(dt) {
    if (w !== innerWidth || h !== innerHeight) {
      w = innerWidth;
      h = innerHeight;
      const a = w / h;
      const tall = a <= 0.93;
      camera.fov = tall ? Math.min(92, Math.max(62, 32.8 / a)) : Math.min(59, Math.max(38.7, 57 / a));
      camera.position.set(0, 0.267, 1.067);
      camera.lookAt(0, 0.172, 0);
      const x = tall ? 0.692 : Math.max(0.751, 0.784 - 0.033 * (a - 1) * 1.3),
        y = tall ? 0.236 : 0.502;
      camera.setViewOffset(w, h, (0.5 - x) * w, (0.5 - y) * h, w, h);
      const ratio = a / (16 / 9);
      backdrop.repeat.set(Math.min(1, ratio), Math.min(1, 1 / ratio));
      backdrop.offset.set((1 - backdrop.repeat.x) * 0.51, (1 - backdrop.repeat.y) * 0.57);
    }
    t += dt;
    blink = Math.max(0, blink - dt);
    attention = T.MathUtils.damp(attention, interest, 2.4, dt);
    const turn = blink > 0 ? 0.355 * sin((Math.PI * blink) / 1.65) : 0;
    cat.update(dt, 0, 0, false, 0, 0.443 + turn + attention * 0.21 + sin(t * 0.627) * 0.144);
    shadow(pose, 0);
    moth.position.set(
      -0.303 + 0.016 * cos(t * 0.837),
      0.244 + 0.023 * sin(t * 1.231),
      0.083 + 0.022 * cos(t * 0.54),
    );
    moth.rotation.set(-0.11, 0.27 + sin(t * 0.64) * 0.42, -0.18 + sin(t * 1.45) * 0.28);
    for (const wing of moth.userData.wings) wing.rotation.y = -0.4 + sin(t * 14.58) * 0.88;
    glow.material.opacity = 0.48 + 0.15 * sin(t * 2.3);
    const exposure = renderer.toneMappingExposure;
    renderer.toneMappingExposure = 1.1;
    renderer.render(scene, camera);
    renderer.toneMappingExposure = exposure;
  }
  return { frame, glance, greet };
}

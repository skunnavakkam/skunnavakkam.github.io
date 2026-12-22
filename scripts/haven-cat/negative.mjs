// Archival stereo pair, exposed once with the live street meshes and
// materials. Neither a saved copy nor a change of sun can re-shoot Monday.
import { writeFileSync, mkdirSync } from 'node:fs';
import { continueSave, exercise } from './windows-tests.mjs';
import { launch } from './browser.mjs';
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 1360, height: 1020 } });
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  const photos = await p.evaluate(async () => {
    const { scene, renderer, THREE: T } = await import('./engine.js');
    const { photograph, stereo: s } = await import('./street-eyes.js');
    const { blockX } = await import('./street-chart.js');
    const g = window.__game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 44, stage: 0, work: {}, trip: { perch: null } });
    r.d.rideReady = true;
    r.d.teaReply = 'one';
    g.continuation.sync();
    if (!r.city) throw Error('The street is missing');
    g.setSky(0);
    g.P.pos.set(blockX + 7.749, 0.405, 36.495);
    g.P.onGround = true;
    g.step(32, 1 / 30, true);
    const historic = new T.Group();
    photograph(historic);
    historic.position.x = blockX;
    scene.add(historic);
    renderer.setPixelRatio(1);
    renderer.setSize(1360, 1020, false);
    const rad = Math.PI / 180,
      az = s.az * rad,
      el = s.up * rad;
    const R = new T.Vector3(Math.cos(az), 0, Math.sin(az));
    const N = new T.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    return [-1, 1].map((i) => {
      const c = new T.PerspectiveCamera(s.fov, 4 / 3, 0.38, 490);
      c.position.set(...s.eye);
      c.position.x += blockX;
      c.position.addScaledVector(R, i * s.gap * 0.5);
      c.lookAt(c.position.clone().add(N));
      c.updateMatrixWorld(true);
      renderer.render(scene, c);
      const strip = document.createElement('canvas');
      strip.width = 1360;
      strip.height = 1020;
      const pen = strip.getContext('2d');
      pen.filter = 'blur(0.51px) saturate(52%) contrast(92%) sepia(19%)';
      pen.drawImage(renderer.domElement, 0, 0);
      const target = [s.flower, s.star, s.tin, [9.13, 22.09, 20.22]].map((q) => {
        const a = new T.Vector3(...q);
        a.x += blockX;
        a.project(c);
        return [Math.round(680 * (1 + a.x)), Math.round(510 * (1 - a.y))];
      });
      return { data: strip.toDataURL('image/jpeg', 0.946).split(',')[1], target };
    });
  });
  const folder = new URL('../../static/haven-cat/assets/prints/', import.meta.url);
  mkdirSync(folder, { recursive: true });
  for (let i = 0; i < 2; i++) {
    writeFileSync(new URL(i ? 'right.jpg' : 'left.jpg', folder), Buffer.from(photos[i].data, 'base64'));
    console.log(i, photos[i].target);
  }
} finally {
  await b.close();
}

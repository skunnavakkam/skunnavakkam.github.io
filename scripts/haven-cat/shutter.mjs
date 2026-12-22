// Expose the other camera at the first crack of light underneath Kit's gate.
import { writeFileSync } from 'node:fs';
import { launch } from './browser.mjs';
import { continueSave, exercise } from './windows-tests.mjs';
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 1160, height: 870 } });
  p.on('pageerror', (e) => console.error(e));
  await continueSave(p);
  await p.evaluate(exercise, { until: 1 });
  const image = await p.evaluate(async () => {
    const { renderer, scene, THREE: T } = await import('./engine.js');
    const { blockX, flatFloor: y } = await import('./street-chart.js');
    const g = window.__game,
      r = g.continuation.active.run;
    Object.assign(r.data, { episode: 50, stage: 0, work: {}, trip: { perch: null } });
    r.d.rideReady = true;
    g.continuation.sync();
    g.P.pos.set(blockX + 19.466, y, 6.336);
    g.P.onGround = true;
    g.setSky(0);
    g.step(26, 1 / 30, true);
    g.P.group.visible = false;
    r.city.b.trial.pose(0.089, true);
    const c = new T.PerspectiveCamera(46, 4 / 3, 0.076, 256);
    c.position.set(blockX + 19.637, y + 0.599, 4.927);
    c.lookAt(blockX + 21.77, y + 0.754, 5.111);
    c.updateMatrixWorld();
    renderer.setPixelRatio(1);
    renderer.setSize(1160, 870, false);
    renderer.render(scene, c);
    const im = document.createElement('canvas');
    im.width = 1160;
    im.height = 870;
    const g2 = im.getContext('2d');
    g2.filter = 'contrast(103%) brightness(108%) saturate(48%) sepia(31%) blur(.33px)';
    g2.drawImage(renderer.domElement, 0, 0);
    return im.toDataURL('image/jpeg', 0.92).split(',')[1];
  });
  writeFileSync(
    new URL('../../static/haven-cat/assets/prints/shutter.jpg', import.meta.url),
    Buffer.from(image, 'base64'),
  );
} finally {
  await b.close();
}

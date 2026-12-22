// Reconstruct the same scenery as the game, stopping before vertex batching.
// This is optional. The finished site only needs the two baked textures.
import { openSync, writeSync, closeSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch, url } from './browser.mjs';

async function exportTriangles(path) {
  const browser = await launch();
  const output = openSync(path, 'w');
  try {
    const page = await browser.newPage({ viewport: { width: 480, height: 260 } });
    await page.route(/\/game\.js(?:\?.*)?$/, (route) =>
      route.fulfill({ contentType: 'text/javascript', body: '' }),
    );
    await page.exposeFunction('addMesh', (s) => {
      writeSync(output, Buffer.from(s, 'base64'));
    });
    await page.goto(url);
    return await page.evaluate(async () => {
      const { scene, THREE: T, loadAssets } = await import('./engine.js');
      const { buildWorld } = await import('./world.js');
      await loadAssets();
      buildWorld();
      scene.updateMatrixWorld(true);
      let array = new Float32Array(9 * 20000),
        value = 0,
        total = 0;
      const p = new T.Vector3(),
        bounds = new T.Box3(),
        objects = [];
      scene.traverseVisible((o) => {
        if (
          o.isMesh &&
          o.castShadow &&
          !o.material.transparent &&
          !o.material.alphaTest &&
          !o.isSkinnedMesh &&
          !o.isInstancedMesh
        )
          objects.push(o);
      });
      for (const o of objects) {
        const g = o.geometry,
          v = g.attributes.position,
          idx = g.index;
        if (!g.boundingBox) g.computeBoundingBox();
        bounds.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
        if (
          bounds.min.y > 7.5 ||
          bounds.max.y < 0.09 ||
          bounds.min.x > 37 ||
          bounds.max.x < -29 ||
          bounds.max.z < -24 ||
          bounds.min.z > 51
        )
          continue;
        for (let i = 0, n = idx ? idx.count : v.count; i < n; i++) {
          p.fromBufferAttribute(v, idx ? idx.getX(i) : i).applyMatrix4(o.matrixWorld);
          p.toArray(array, value);
          value += 3;
          total++;
          if (value >= array.length) {
            await write();
            value = 0;
          }
        }
      }
      if (value) await write();
      async function write() {
        let bytes = new Uint8Array(array.buffer, 0, value * 4),
          s = '';
        for (let j = 0; j < bytes.length; j += 16384) s += String.fromCharCode(...bytes.subarray(j, j + 16384));
        await window.addMesh(btoa(s));
      }
      return { meshes: objects.length, triangles: total / 3 };
    });
  } finally {
    closeSync(output);
    await browser.close();
  }
}

const dir = mkdtempSync(join(tmpdir(), 'haven-cat-'));
const dest = fileURLToPath(new URL('../../static/haven-cat/assets/t/', import.meta.url));
try {
  const faces = join(dir, 'geometry.f32');
  const report = await exportTriangles(faces);
  if (report.triangles < 1) throw Error('No static geometry found');
  console.log(report);
  const script = fileURLToPath(new URL('./occlusion.py', import.meta.url));
  execFileSync(process.env.PYTHON || 'python3', [script, faces, dir], { stdio: 'inherit' });
  for (const file of ['groundao_d.jpg', 'volumeao_d.jpg']) copyFileSync(join(dir, file), join(dest, file));
} finally {
  rmSync(dir, { recursive: true, force: true });
}

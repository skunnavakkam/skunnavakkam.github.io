// Expose the two Cantor negatives and the alterations using the game's Ash
// model, coat shader, plants, textures and lights. Only the print ships.
import { writeFileSync } from 'node:fs';
import { launch, url } from './browser.mjs';
const b = await launch();
try {
  const p = await b.newPage({ viewport: { width: 1024, height: 1024 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 250));
  });
  await p.route(/\/game\.js(?:\?.*)?$/, (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await p.goto(url);
  const photo = await p.evaluate(async () => {
    const { renderer, THREE: T, loadAssets, mat, flat, box, cyl, canvasTex, model } = await import('./engine.js');
    const { actor, shadow } = await import('./events/stage.js');
    const { at, mesh, arc, cushion, turned } = await import('./details.js');
    const { streetCoat } = await import('./society-art.js');
    const { PI, sin, cos } = Math;
    await loadAssets();
    await document.fonts.load('700 76px Alegreya');
    const studio = new T.Scene();
    renderer.setPixelRatio(1);
    renderer.setSize(1536, 1536, false);
    renderer.toneMappingExposure = 0.995;
    const cam = new T.PerspectiveCamera(28, 1, 0.1, 10);
    cam.position.set(0, 0.347, 1.32);
    cam.lookAt(0, 0.182, 0);
    const key = new T.DirectionalLight(0xffe5be, 3.28);
    key.position.set(-0.972, 1.57, 1.083);
    key.castShadow = true;
    Object.assign(key.shadow.camera, { left: -0.95, right: 0.95, top: 0.95, bottom: -0.95, near: 0.05, far: 4 });
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.00012;
    key.shadow.normalBias = 0.00054;
    const rim = new T.DirectionalLight(0xffce8a, 3.26);
    rim.position.set(0.806, 0.801, -0.718);
    const bounce = new T.DirectionalLight(0xbfcaff, 0.52);
    bounce.position.set(0.7, 0.3, 0.916);
    studio.add(key, rim, bounce, new T.HemisphereLight(0xffefd6, 0xdb986b, 0.76));
    const gold = flat(0xd59c53, { metalness: 0.34, roughness: 0.38 }),
      cream = flat(0xffefc5),
      ink = flat(0x241913),
      walnut = mat('cedar', 0x714231),
      chestnut = mat('oak', 0x9a5639);
    const prop = (name, x, y, z, size, turn = 0) => {
      const m = model(name, size);
      m.position.set(x, y, z);
      m.rotation.y = turn;
      studio.add(m);
      return m;
    };
    function shade(g, x, z, w, d, opacity = 0.8) {
      const sh = shadow(g, w, d);
      sh.position.set(x, 0.002, z);
      sh.material.opacity = opacity;
      return sh;
    }
    // Library wainscoting, afternoon sun, fine brass beading.
    box(studio, 3, 0.08, 3, mat('wool', 0x822b27), 0, -0.08, 0, 0.53);
    for (const z of [0.234, 0.265, 0.331])
      box(studio, 2, 0.0005, 0.006, mat('wool', 0xfac676), 0, 0.0001, z, 0.51);
    for (let i = -19; i <= 19; i++) {
      const h = box(studio, 0.014, 0.0005, 0.014, mat('wool', 0xe9904b), i * 0.036, 0.001, 0.248, 0.5);
      h.rotation.y = PI / 4;
    }
    box(studio, 3, 2, 0.032, mat('linen', 0x427073), 0, 0, -0.709, 1.5);
    box(studio, 3, 0.337, 0.048, walnut, 0, 0, -0.66, 0.88);
    for (const [y, h] of [
      [0.048, 0.075],
      [0.299, 0.03],
      [0.324, 0.036],
      [0.361, 0.008],
    ]) {
      box(studio, 3, h, 0.106, y > 0.36 ? gold : chestnut, 0, y, -0.658, 1.4);
    }
    for (const x of [-0.62, -0.271, 0.077, 0.416]) box(studio, 0.029, 0.241, 0.049, chestnut, x, 0.064, -0.621, 1);
    // Window and drapes behind Ash.
    for (const x of [-0.546, -0.302, -0.058])
      for (const y of [0.518, 0.809]) {
        box(
          studio,
          0.232,
          0.269,
          0.017,
          flat(0xf2bf86, { emissive: 0xffdea4, emissiveIntensity: 1.15 }),
          x,
          y - 0.134,
          -0.679,
        );
      }
    for (const x of [-0.669, -0.426, -0.18, 0.069]) box(studio, 0.018, 0.626, 0.027, walnut, x, 0.366, -0.658);
    box(studio, 0.791, 0.019, 0.077, walnut, -0.298, 0.648, -0.648, 1.8);
    for (let i = 0; i < 7; i++) {
      const drape = cyl(
        studio,
        0.068,
        0.047,
        1,
        mat('linen', 0x864039),
        0.082 + i * 0.049,
        0.35,
        -0.584 - (i % 2) * 0.034,
        18,
      );
      drape.scale.z = 0.78;
    }
    prop('fern', -0.36, 0, -0.461, 0.502, 0.7);
    prop('roses', 0.421, 0.042, -0.551, 0.644, -0.48);
    const basket = at(0.266, 0, -0.201, -0.29, studio);
    shade(basket, 0, 0, 0.51, 0.41, 0.96);
    const weave = mat('cane', 0xdfa059);
    const rimMaterial = mat('oak', 0x85502e);
    const basketBody = cyl(basket, 0.183, 0.149, 0.165, weave, 0, 0.004, 0, 44);
    basketBody.scale.z = 0.81;
    basketBody.material = basketBody.material.clone();
    basketBody.material.map = basketBody.material.map.clone();
    basketBody.material.map.repeat.set(2.45, 0.52);
    basketBody.material.map.needsUpdate = true;
    for (const [radius, h] of [
      [0.15, 0.008],
      [0.152, 0.015],
      [0.178, 0.148],
      [0.181, 0.158],
      [0.185, 0.169],
    ]) {
      mesh(basket, new T.TorusGeometry(radius, 0.005, 6, 72), rimMaterial, 0, h, 0).rotation.x = PI / 2;
      basket.children.at(-1).scale.y = 0.81;
    }
    for (let i = 0; i < 26; i++) {
      const x = sin((i * PI) / 13),
        z = cos((i * PI) / 13) * 0.81;
      arc(
        basket,
        [
          [x * 0.151, 0.009, z * 0.151],
          [x * 0.166, 0.081, z * 0.166],
          [x * 0.184, 0.159, z * 0.184],
        ],
        0.00284,
        rimMaterial,
        6,
      );
    }
    arc(
      basket,
      Array.from({ length: 22 }, (_, i) => [cos((i * PI) / 21) * 0.179, 0.16 + sin((i * PI) / 21) * 0.207, 0.006]),
      0.0097,
      rimMaterial,
      52,
    );
    const lid = at(0, 0.174, -0.126, 0, basket);
    const cover = cyl(lid, 0.183, 0.186, 0.018, weave, 0, 0, 0.126, 48);
    cover.scale.z = 0.81;
    const leather = mat('oak', 0x6f3123);
    cushion(basket, 0, 0.103, 0.139, 0.04, 0.102, 0.009, leather, 0.006);
    const clasp = at(0, 0.097, 0.15, 0, basket);
    cushion(clasp, 0, 0, 0, 0.049, 0.037, 0.007, gold, 0.006);
    mesh(clasp, new T.SphereGeometry(0.006), ink, 0, 0.003, 0.004).scale.z = 0.34;
    box(clasp, 0.004, 0.011, 0.003, ink, 0, -0.009, 0.006);
    // Enamel tea canister, with the type wrapped around the cylinder.
    const tin = at(-0.178, 0, 0.11, 0.116, studio);
    const jade = flat(0x114248, { roughness: 0.37, metalness: 0.1 });
    shade(tin, 0, 0, 0.267, 0.226);
    cyl(tin, 0.066, 0.066, 0.165, jade, 0, 0.001, 0, 48);
    for (const y of [0.002, 0.014, 0.124, 0.137, 0.158]) cyl(tin, 0.067, 0.067, 0.0035, gold, 0, y, 0, 48);
    const label = canvasTex(768, 512, (c) => {
      c.fillStyle = '#0b4847';
      c.fillRect(0, 0, 768, 512);
      c.textAlign = 'center';
      c.fillStyle = '#f3c376';
      c.strokeStyle = '#e0b063';
      c.lineWidth = 6;
      c.strokeRect(29, 20, 710, 472);
      c.strokeRect(42, 31, 684, 450);
      c.font = '700 178px Alegreya';
      c.fillText('TEA', 384, 311);
      c.font = '700 55px Alegreya';
      c.fillText('N°  17', 384, 408);
      c.beginPath();
      c.moveTo(384, 51);
      c.lineTo(410, 92);
      c.lineTo(384, 130);
      c.lineTo(358, 92);
      c.fill();
      for (const i of [-1, 1])
        for (let j = 0; j < 4; j++) {
          c.beginPath();
          c.ellipse(384 + i * (71 + 38 * j), 96 + (j % 2 ? 6 : -6), 19, 7, i * (j % 2 ? -0.5 : 0.5), 0, PI * 2);
          c.fill();
        }
    });
    mesh(
      tin,
      new T.CylinderGeometry(0.0662, 0.0662, 0.104, 60, 1, true, -1.213, 2.426),
      flat(0xffffff, { map: label }),
      0,
      0.071,
      0,
    );
    const knob = turned(
      tin,
      0,
      0.162,
      0,
      [
        [0.018, 0],
        [0.008, 0.006],
        [0.009, 0.013],
        [0.017, 0.018],
        [0.017, 0.021],
        [0.001, 0.023],
      ],
      gold,
      26,
    );
    const ball = at(0.14, 0, 0.151, -0.13, studio);
    const wool = mat('wool', 0x5c9086);
    shade(ball, 0, 0.001, 0.128, 0.108);
    mesh(ball, new T.SphereGeometry(0.037, 32, 28), wool, 0, 0.036, 0);
    for (let i = -7; i <= 7; i++) {
      const yarn = mesh(
        ball,
        new T.TorusGeometry(Math.sqrt(0.037 ** 2 - (i * 0.0043) ** 2), 0.0017, 5, 60),
        wool,
        i * 0.0043,
        0.036,
        0,
      );
      yarn.rotation.y = PI / 2;
    }
    for (let i = -5; i <= 5; i++) {
      const thread = mesh(
        ball,
        new T.TorusGeometry(Math.sqrt(0.0384 ** 2 - (i * 0.0033) ** 2), 0.00195, 5, 72),
        wool,
        i * 0.00128,
        0.036 + i * 0.00317,
        0,
      );
      thread.rotation.set(PI / 2, -0.41, -0.15);
    }
    arc(
      ball,
      [
        [0.01, 0.019, 0.02],
        [-0.014, 0.001, 0.041],
        [-0.109, 0.003, 0.019],
        [-0.125, 0.002, 0.035],
        [-0.051, 0.002, 0.044],
        [0.016, 0.003, 0.053],
        [0.092, 0.002, 0.018],
        [0.133, 0.002, 0.041],
      ],
      0.0018,
      wool,
      80,
    );
    const cats = [];
    for (const altered of [false, true]) {
      const g = at(0.07, 0.002, -0.166, -0.449, studio);
      const cat = actor(g);
      streetCoat(cat, 'Ash', altered);
      if (altered) {
        const bell = cat.group
          .getObjectByName('neck')
          .children.find((o) => o.type === 'Group' && o.position.z === 0.042);
        bell.children.at(-1).visible = false;
      }
      for (let i = 0; i < 9; i++) cat.set(0, 0, 0, 0, 1 / 60, 0, 0, 0, 0.449);
      cats.push(g);
    }
    // Short contact shadows hold the paws against the woven rug.
    for (const cat of cats) {
      for (const child of cat.children[1].getObjectsByProperty('isBone', true)) {
        if (!child.name.endsWith('Paw')) continue;
        const point = cat.worldToLocal(child.getWorldPosition(new T.Vector3()));
        shade(cat, point.x, point.z + 0.008, 0.078, 0.072, 0.91);
      }
    }
    const out = document.createElement('canvas'),
      N = 864;
    out.width = 3 * N;
    out.height = N;
    const c = out.getContext('2d');
    c.imageSmoothingQuality = 'high';
    for (let i = 0; i < 3; i++) {
      cats[0].visible = i === 0;
      cats[1].visible = i === 1;
      knob.visible = clasp.visible = i !== 1;
      lid.rotation.x = i === 2 ? -1.12 : 0;
      renderer.render(studio, cam);
      c.drawImage(renderer.domElement, i * N, 0, N, N);
    }
    return out.toDataURL('image/jpeg', 0.961).split(',')[1];
  });
  if (errors.length) throw Error(errors.join('\n'));
  const out = process.argv[2] || new URL('../../static/haven-cat/assets/t/cantor_d.jpg', import.meta.url);
  writeFileSync(out, Buffer.from(photo, 'base64'));
  console.log('Cantor photo exposed', Math.ceil((photo.length * 0.75) / 1024), 'KiB');
} finally {
  await b.close();
}

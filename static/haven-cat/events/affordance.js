// Warm reflected light at the point of contact, in metres in the prop's
// local frame. Depth-tested like the furniture, with no lights or bloom pass.
import { THREE as T, camera, canvasTex } from '../engine.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
let gleam, edge;
const plane = new T.PlaneGeometry();
function reflection() {
  return canvasTex(128, 128, (g) => {
    const tint = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [stop, color] of [
      [0, '#fff2bd'],
      [0.13, '#ffdf86cb'],
      [0.38, '#ffb94266'],
      [0.75, '#ff942017'],
      [1, '#ff802000'],
    ])
      tint.addColorStop(stop, color);
    g.fillStyle = tint;
    g.fillRect(0, 0, 128, 128);
  });
}
function paperEdge() {
  return canvasTex(256, 352, (g, w, h) => {
    g.strokeStyle = g.shadowColor = '#ffc150';
    g.lineWidth = 3;
    g.shadowBlur = 19;
    for (let i = 0; i < 3; i++) g.strokeRect(26, 33, w - 52, h - 66);
  });
}

export function makeHighlight(id, group) {
  gleam ??= reflection();
  const lights = [];
  function patch(parent, map = gleam, geo = plane) {
    const mat = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      forceSinglePass: true,
    });
    const light = new T.Mesh(geo, mat);
    light.visible = false;
    light.name = 'Interaction glow';
    lights.push(light);
    parent.add(light);
    return light;
  }
  function glint(x, y, z, w, h, yaw = 0, tilt = 0) {
    const light = patch(group);
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    light.rotation.set(tilt, yaw, 0, 'YXZ');
  }
  const half = Math.PI / 2;
  switch (id) {
    case 'ribbon':
      // Borrow the curled front of each program, including the flying page.
      edge ??= paperEdge();
      for (const paper of group.children.filter((m) => m.material?.emissiveMap)) {
        const light = patch(paper, edge, paper.geometry);
        light.scale.set(1.255, 1.231, 1);
        light.material.polygonOffset = true;
        light.material.polygonOffsetFactor = light.material.polygonOffsetUnits = -1;
      }
      break;
    case 'echo':
      for (let i = 0; i < 4; i++) glint((i - 1.5) * 0.227, 0.18, 0.014, 0.24, 0.164);
      break;
    case 'cups':
      for (const x of [-0.267, 0, 0.267]) glint(x, 0.142, 0.048, 0.217, 0.135);
      break;
    case 'pantry':
      for (let i = 0; i < 5; i++)
        glint(0.388 + i * 0.062, 0.019, 0.091 + 0.036 * Math.sin(i * 1.72), 0.123, 0.092, 0, -half);
      break;
    case 'bowling':
      glint(0, 0.228, 0.044, 0.329, 0.172);
      break;
    case 'breaker':
      for (const z of [-0.11, 0.11]) glint(0, 0.022, z, 0.405, 0.054, 0, -0.75);
      break;
    case 'climb': {
      // These rails slide with the first two ledges.
      const rails = group.getObjectsByProperty('name', 'Rig entry rail');
      for (const rail of rails) {
        const light = patch(rail);
        light.position.z = 0.009;
        light.scale.set(rail.geometry.parameters.width * 1.5, 0.139, 1);
      }
      break;
    }
    case 'rhythm':
      // The upright is already baked into the hall. Follow the leading
      // edge of its white keys without touching the batched material.
      glint(-0.178, 0.276, 0, 1.646, 0.151, half, -0.48);
      break;
  }
  // A glint on a round brass lip should remain visible as the player
  // circles it. Reflections along straight edges stay fixed to the edge.
  const round = id === 'echo' || id === 'cups' || id === 'bowling';
  return (time) => {
    lights.forEach((light, i) => {
      light.visible = time != null;
      if (!light.visible) return;
      if (round) light.lookAt(camera.position);
      light.material.opacity = still.matches ? 0.76 : 0.75 + 0.21 * Math.sin(time * 2.35 - i * 0.59);
    });
  };
}

import { T, mesh, mat, canvasTex, once, dice, clamp } from './shore-art.js';
import { EAST, LENGTH, NORTH, SOUTH, sand } from './shore-coast.js';
import { coverWithMesh } from './shapes.js';
const { min, max, cos, sin } = Math;
export function grain() {
  return once('grain', () =>
    canvasTex(512, 512, (p, W, H) => {
      const r = dice(8119),
        c = p.createImageData(W, H);
      for (let i = 0; i < c.data.length; i += 4) {
        const delta = (r() + r() - 1) * 61;
        c.data[i] = 231 + delta;
        c.data[i + 1] = 202 + delta;
        c.data[i + 2] = 164 + delta;
        c.data[i + 3] = 255;
      }
      p.putImageData(c, 0, 0);
      for (let i = 0; i < 1781; i++) {
        p.fillStyle = r() < 0.57 ? '#5545354d' : '#fff9d3aa';
        p.fillRect(W * r(), H * r(), 0.61 + r() * 1.48, 0.54 + r() * 1.2);
      }
    }),
  );
}
export function beach(a) {
  const fabric = mat('stucco').clone();
  fabric.map = grain();
  fabric.normalScale.set(0.56, 0.56);
  fabric.vertexColors = true;
  fabric.onBeforeCompile = (s) => {
    s.uniforms.seaHeight = a.level;
    s.vertexShader =
      'varying vec3 beach;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n beach=position;');
    s.fragmentShader =
      'uniform float seaHeight; varying vec3 beach;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
    #include <color_fragment>
    float h=beach.y-seaHeight;
    float damp=1.-smoothstep(-.1,.53,h+.017*sin(5.6*beach.x-8.*beach.z));
    float wave=sin(16.*beach.z+2.*sin(beach.x*4.5)+sin(beach.z*.34+beach.x*2.4));
    diffuseColor.rgb *= (1.+(.052+.04*damp)*wave)*mix(vec3(1.),vec3(.478,.552,.632),damp);
   `,
      );
  };
  fabric.customProgramCacheKey = () => 'shore-grain';
  // Make one continuous surface, including a narrow apron outside the fence.
  const xyz = [],
    uv = [],
    colors = [],
    faces = [];
  const w = LENGTH + 17;
  for (let z = NORTH - 8; z <= SOUTH + 16; z++)
    for (let x = -8; x <= LENGTH + 8; x++) {
      const y = sand(x, z);
      const t = clamp((z - 41) * 0.57) + clamp((7 - x) * 0.19) * clamp((z - 24) * 0.3);
      const s =
        0.92 + 0.082 * sin(x * 0.49 + z * 0.78) * cos(x * 0.75 - z * 0.22) + 0.038 * cos(x * 1.57 - z * 1.97);
      xyz.push(x, y, z);
      colors.push(s * (1 - 0.63 * t), s * (1 - 0.52 * t), s * (1 - 0.72 * t));
      uv.push(x / 3.84, z / 3.84);
      const i = xyz.length / 3 - 1;
      if (x < LENGTH + 8 && z < SOUTH + 16) faces.push(i, i + w, i + 1, i + 1, i + w, i + w + 1);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3));
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  const ground = mesh(a.fixed, geo, fabric);
  ground.castShadow = false;
  // Four-metre patches keep the existing paw and camera triangle casts local.
  for (let x = 0; x < LENGTH; x += 4)
    for (let z = NORTH; z < SOUTH; z += 4) {
      const tri = [],
        points = [];
      let lo = Infinity,
        hi = -Infinity;
      for (let v = 0; v <= 4; v++)
        for (let u = 0; u <= 4; u++) {
          const y = sand(x + u, z + v);
          lo = min(y, lo);
          hi = max(y, hi);
          points.push(EAST + x + u, y, z + v);
          const i = u + v * 5;
          if (u < 4 && v < 4) tri.push(i, i + 5, i + 1, i + 1, i + 5, i + 6);
        }
      if (hi < 0.12) continue;
      const c = a.block(x + 2, z + 2, 4.0003, 4.0003, hi + 0.007, lo - 0.007, 'beach');
      coverWithMesh(c, points, tri);
    }
}

// Point the camera at the actual buildings. Render once into a small
// local target, leaving the player’s canvas, lights and previous target
// exactly where they were. This is also the camera in the pavilion.
import { THREE as T, renderer, scene } from './engine.js';
import { EAST } from './shore-coast.js';
import { dice, clamp } from './shore-art.js';
const { abs, min, max, sin } = Math;
const test = new T.PerspectiveCamera(45, 1.75, 0.023, 230);
export function pointCamera(eye, pose, aspect) {
  const [x, y, z, bearing, pitch, fov] = pose;
  eye.position.set(x + EAST, y, z);
  eye.rotation.set(-pitch, bearing, 0, 'YXZ');
  eye.fov = fov;
  eye.aspect = aspect;
  eye.updateMatrixWorld();
  eye.updateProjectionMatrix();
  return eye;
}
export function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
export function develop(pose, w, h) {
  const eye = pointCamera(test, pose, w / h);
  const next = new T.WebGLRenderTarget(w, h, {
    depthBuffer: true,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  next.texture.colorSpace = T.SRGBColorSpace;
  const previous = renderer.getRenderTarget();
  const auto = renderer.shadowMap.autoUpdate;
  const check = renderer.shadowMap.needsUpdate;
  const rgba = new Uint8Array(w * h * 4);
  try {
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = false;
    renderer.setRenderTarget(next);
    renderer.render(scene, eye);
    renderer.readRenderTargetPixels(next, 0, 0, w, h, rgba);
  } finally {
    renderer.setRenderTarget(previous);
    renderer.shadowMap.autoUpdate = auto;
    renderer.shadowMap.needsUpdate = check;
    next.dispose();
  }
  const image = canvas(w, h);
  const c = image.getContext('2d');
  const entry = c.createImageData(w, h);
  for (let j = 0; j < h; j++) {
    const u = (h - j - 1) * w * 4;
    entry.data.set(rgba.subarray(u, u + 4 * w), 4 * j * w);
  }
  c.putImageData(entry, 0, 0);
  return image;
}
export function pencils(image) {
  const { width: w, height: h } = image;
  const c = image.getContext('2d');
  const entry = c.getImageData(0, 0, w, h);
  const data = entry.data;
  const gray = new Float32Array(w * h);
  const rng = dice(178243);
  for (let i = 0; i < gray.length; i++)
    gray[i] = 0.273 * data[i * 4] + 0.631 * data[i * 4 + 1] + 0.096 * data[i * 4 + 2];
  for (let y = 0; y < h; y++) {
    const column = y * w;
    for (let x = 0; x < w; x++) {
      const i = x + column,
        offset = i * 4;
      const red = data[offset],
        green = data[offset + 1],
        blue = data[offset + 2];
      const luminance = gray[i];
      const middle = x >= 2 && y >= 2 && x < w - 2 && y < h - 2;
      const edge = middle ? abs(gray[i - 1] - gray[i + 1]) + abs(gray[i - w] - gray[i + w]) : 0;
      const flank = middle
        ? max(0, (gray[i - 2] + gray[i + 2] + gray[i - w * 2] + gray[i + w * 2]) * 0.25 - luminance)
        : 0;
      const dark = 1 - luminance / 255;
      const shadow = dark * dark;
      const line = clamp((0.381 * edge + flank - 6.813) / 52);
      const pen = clamp((Math.floor(dark * 6.991) / 7) * 0.187 + line * 0.821 + shadow * 0.227);
      const hatch = sin(y * 1.447 + x * 1.117 + sin(0.176 * x + 0.097 * y) * 1.296 + rng() * 0.782);
      const cross = sin(y * 1.183 - x * 0.783 + sin(0.102 * x - 0.144 * y) * 0.899 + rng() * 0.704);
      const tone = clamp(pen + shadow * (hatch > 0.087 ? 0.292 : 0) + shadow * (cross > 0.546 ? 0.243 : 0));
      const paper = (rng() + rng() - 1) * 0.072;
      const tint = clamp((max(red, green, blue) - min(red, green, blue)) * 0.0061 + 0.121);
      data[offset] = 244 - 201 * tone + (red - luminance) * tint + 197 * paper;
      data[offset + 1] = 223 - 159 * tone + (green - luminance) * tint + 204 * paper;
      data[offset + 2] = 186 - 115 * tone + (blue - luminance) * tint + 201 * paper;
      data[offset + 3] = 255;
    }
  }
  c.putImageData(entry, 0, 0);
  return image;
}

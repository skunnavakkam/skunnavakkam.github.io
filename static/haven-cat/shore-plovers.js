// The short wings close round two downy chicks. Their feet can be seen
// a good while before their heads, especially from the level of the sand.
import { at, rod, egg, cyl, flat, shade, join, clamp, dice } from './shore-art.js';
const { PI, sin, cos, abs, max } = Math;
const bone = () => flat(0xeadcae);
const breast = () => flat(0xf7efd6);
const beak = () => flat(0xa75327);
const stripe = () => flat(0x282d30);
const flank = () => flat(0x806045);
const down = () => flat(0xb89966);
const cap = () => flat(0x624535);
const eye = () => flat(0x211e1c, { roughness: 0.107, metalness: 0.176 });
function leg(g, k, juvenile) {
  const leg = at(k * (juvenile ? 0.015 : 0.042), juvenile ? 0.092 : 0.269, 0.011, 0, g);
  const length = juvenile ? 0.085 : 0.259;
  const r = juvenile ? 0.0038 : 0.007;
  const hue = flat(juvenile ? 0xa36238 : 0xcc732d);
  const knee = [0, -length * 0.476, -length * 0.068];
  rod(leg, [0, 0, 0], knee, r, hue);
  egg(leg, ...knee, r * 1.33, r * 1.33, r * 1.33, hue, 7);
  const ankle = [0, -length, 0];
  rod(leg, knee, ankle, r * 0.843, hue);
  egg(leg, ...ankle, r * 1.24, r, r * 1.22, hue, 7);
  for (const j of [-1, 0, 1]) {
    const u = length * (0.226 - 0.043 * abs(j));
    const end = [j * length * 0.117, -length - 0.001, u];
    rod(leg, ankle, end, r * 0.684, hue);
    rod(leg, end, [end[0] * 1.112, end[1] - 0.001, end[2] + r * 0.779], r * 0.423, stripe());
  }
  if (!juvenile && k === 1) {
    cyl(leg, 0.011, 0.011, 0.014, stripe(), 0, -length * 0.732, -length * 0.034, 9);
    cyl(leg, 0.011, 0.011, 0.024, flat(0x79b9b3), 0, -length * 0.692, -length * 0.039, 9);
  }
  join(leg);
  return leg;
}
function head(g, j) {
  const face = at(0, j ? 0.027 : 0.111, j ? 0.048 : 0.13, 0, g);
  if (j) face.scale.setScalar(0.514);
  egg(face, 0, 0.067, 0.039, 0.093, 0.092, 0.114, j ? down() : breast(), 14);
  egg(face, 0, 0.099, 0.029, 0.094, 0.068, 0.096, j ? cap() : flank(), 13);
  egg(face, 0, 0.141, 0.064, 0.076, 0.026, 0.067, j ? down() : bone(), 12);
  const eyes = [];
  for (const k of [-1, 1]) {
    const brow = at(k * 0.075, 0.084, 0.067, -k * 0.292, face);
    egg(brow, 0.001, 0, 0.003, 0.021, 0.024, 0.064, stripe(), 11).rotation.x = -0.112;
    egg(brow, 0, -0.032, -0.005, 0.021, 0.014, 0.069, j ? bone() : breast(), 11).rotation.x = 0.12;
    egg(brow, 0, 0.029, 0.006, 0.021, 0.013, 0.063, breast(), 11).rotation.x = 0.098;
  }
  const upper = at(0, 0.071, 0.138, 0, face);
  upper.rotation.x = 0.134;
  egg(upper, 0, 0, 0.044, 0.017, 0.011, 0.057, j ? stripe() : beak(), 10);
  egg(upper, 0, 0.003, 0.083, 0.01, 0.008, 0.039, stripe(), 11);
  egg(upper, 0, -0.011, 0.063, 0.012, 0.006, 0.051, stripe());
  join(face);
  for (const k of [-1, 1]) {
    const brow = at(k * 0.075, 0.084, 0.067, -k * 0.292, face);
    const blink = at(k * 0.019, 0.004, 0.007, 0, brow);
    egg(blink, 0, 0, 0, 0.019, 0.022, 0.021, beak(), 11);
    egg(blink, k * 0.005, 0, 0, 0.016, 0.018, 0.017, eye(), 11);
    egg(blink, k * 0.02, 0.006, 0.005, 0.005, 0.005, 0.005, breast(), 7);
    join(blink);
    eyes.push(blink);
  }
  return { face, eyes };
}
function plumage(g, k) {
  const wing = at(k * 0.085, 0.079, 0.042, 0, g);
  egg(wing, 0.037 * k, -0.107, -0.045, 0.091, 0.124, 0.213, flank(), 13).rotation.x = -0.079;
  egg(wing, 0.065 * k, -0.139, -0.008, 0.075, 0.089, 0.142, bone(), 13).rotation.x = -0.263;
  egg(wing, 0.037 * k, -0.058, -0.063, 0.063, 0.099, 0.186, flank(), 13).rotation.x = -0.264;
  egg(wing, 0.086 * k, -0.079, -0.079, 0.024, 0.067, 0.156, bone(), 13).rotation.x = -0.24;
  for (let j = 0; j < 7; j++) {
    const d = j / 6;
    const leaf = at(k * (0.109 + 0.008 * sin(PI * d)), 0.023 - d * 0.183, -0.073 + 0.034 * d, 0, wing);
    egg(leaf, 0, -0.021, -0.069, 0.022, 0.028, 0.131, j === 3 ? breast() : j < 4 ? cap() : flank()).rotation.x =
      -0.313;
    egg(leaf, k * 0.014, -0.026, -0.031, 0.011, 0.013, 0.059, j < 4 ? down() : bone()).rotation.x = -0.363;
  }
  const r = dice(k > 0 ? 159 : 426);
  for (let j = 0; j < 21; j++) {
    const u = r() * 0.144;
    egg(
      wing,
      k * (0.119 + 0.012 * cos((u - 0.078) * 24)),
      0.017 - u,
      0.041 - 0.08 * r(),
      0.008,
      0.007,
      0.011,
      r() < 0.443 ? bone() : cap(),
      6,
    );
  }
  join(wing);
  return wing;
}
function chick(g, id) {
  const b = at(0, 0, 0, 0, g);
  const body = at(0, 0.103, 0, 0, b);
  egg(body, 0, 0, 0, 0.054, 0.053, 0.079, bone(), 11);
  egg(body, 0, 0.021, -0.006, 0.056, 0.043, 0.078, down(), 10);
  egg(body, 0, 0.051, -0.023, 0.023, 0.021, 0.061, jColor(id));
  for (const k of [-1, 1]) {
    egg(body, 0.046 * k, 0.018, -0.016, 0.014, 0.032, 0.065, id ? cap() : flank());
    egg(body, 0.054 * k, 0.024, -0.011, 0.011, 0.011, 0.054, id ? down() : bone());
    egg(body, 0.054 * k, 0.029, -0.026, 0.009, 0.006, 0.027, stripe());
  }
  join(body);
  const h = head(body, true);
  const feet = [leg(b, -1, true), leg(b, 1, true)];
  const shadow = shade(b, 0, -0.002, 0, 0.17, 0.236, 0.54);
  return { b, body, h, feet, shadow };
}
function jColor(j) {
  return j ? cap() : stripe();
}
function gaze(h, t, lean) {
  h.face.rotation.y = 0.227 * sin(t * 2.44) + 0.534 * sin(t * 1.172) + lean;
  h.face.rotation.z = 0.138 * sin(t * 1.242);
  const blink = clamp((abs(sin(t * 1.026)) - 0.981) * 59);
  for (const eye of h.eyes) eye.scale.y = 1 - 0.941 * blink;
}
function along(feet, cycle, k) {
  feet[0].rotation.x = sin(cycle) * 0.418 * k;
  feet[1].rotation.x = -feet[0].rotation.x;
}
export function family(g) {
  const hen = at(0, 0, 0, 0, g);
  const body = at(0, 0.306, 0, 0, hen);
  const base = at(0, 0, 0, 0, body);
  egg(base, 0, 0, 0, 0.128, 0.111, 0.216, breast(), 14);
  egg(base, 0, 0.044, -0.063, 0.119, 0.106, 0.22, flank(), 14);
  egg(base, 0, -0.041, 0.067, 0.133, 0.098, 0.157, breast(), 14);
  egg(base, 0, -0.021, -0.109, 0.132, 0.116, 0.162, flank(), 14);
  for (const k of [-1, 1]) {
    egg(base, k * 0.029, 0.048, -0.256, 0.046, 0.024, 0.126, cap(), 10).rotation.y = -k * 0.193;
    egg(base, k * 0.048, 0.056, -0.239, 0.031, 0.011, 0.082, whiteTip()).rotation.y = -k * 0.193;
  }
  egg(base, 0, 0.066, 0.116, 0.092, 0.089, 0.092, breast());
  egg(base, 0, 0.073, 0.135, 0.097, 0.036, 0.087, stripe(), 12);
  egg(base, 0, 0.092, 0.144, 0.091, 0.018, 0.085, breast(), 12);
  egg(base, 0, 0.042, 0.146, 0.083, 0.021, 0.078, stripe(), 12);
  join(base);
  const h = head(body, false);
  const wings = [plumage(body, -1), plumage(body, 1)];
  const feet = [leg(hen, -1), leg(hen, 1)];
  const young = [chick(g, 0), chick(g, 1)];
  shade(hen, 0, 0.001, 0, 0.478, 0.659, 0.478);
  function pose(t, p, angle, stride, attention, babies, unfold) {
    hen.position.set(...p);
    hen.rotation.y = angle;
    const rest = 1 - max(babies[0].visible, babies[1].visible, attention);
    body.position.y =
      0.293 - 0.064 * rest + attention * 0.042 + 0.004 * sin(3.738 * t) + 0.011 * abs(sin(stride * 12));
    body.rotation.x = attention * -0.077 + 0.041 * sin(1.42 * t);
    body.rotation.z = 0.014 * sin(t * 2.654);
    h.face.rotation.x = 0.07 * max(0, sin(t * 2.31)) + 0.626 * max(0, cos(t * 0.946)) ** 7 * (1 - attention);
    gaze(h, t, 0);
    along(feet, stride * 12, attention);
    for (let i = 0; i < 2; i++) {
      const k = i === 0 ? -1 : 1;
      const v = young[i],
        pose = babies[i];
      const step = pose.stride;
      const waking = pose.visible;
      v.b.position.set(...pose.p);
      v.b.rotation.y = pose.angle;
      v.body.position.y =
        0.077 + waking * 0.027 + 0.003 * sin(t * 3.731 + i * 0.691) + 0.004 * abs(sin(step * 27));
      v.body.rotation.x = 0.166 * (1 - waking) + 0.06 * sin(t * 3.126 + i);
      gaze(v.h, t + 1.777 * i + 0.99, k * 0.247);
      along(v.feet, step * 27, pose.speed);
      wings[i].position.y = 0.079 - 0.039 * rest;
      wings[i].rotation.z = k * (0.079 + unfold * 1.138 + 0.035 * sin(3.424 * t - i));
      wings[i].rotation.y = k * (0.03 + unfold * 0.271);
    }
  }
  return { hen, young, pose };
}
const whiteTip = () => flat(0xefdbb7);

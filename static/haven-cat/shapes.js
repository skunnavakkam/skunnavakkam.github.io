// The rectangular bounds are the broad phase for every collider. Only
// turned stonework needs a second, circular test. All lengths in metres.
const { max, min, sqrt } = Math;
export function covers(c, x, z) {
  if (x <= c.x1 || x >= c.x2 || z <= c.z1 || z >= c.z2) return false;
  if (c.cloth) return clothTop(c, x, z) > -Infinity;
  if (!c.outer) return true;
  const d = (x - c.cx) ** 2 + (z - c.cz) ** 2;
  return d < c.outer ** 2 && (!c.inner || d > c.inner ** 2);
}
export function touches(c, x, z, r) {
  if (x < c.x1 - r || x > c.x2 + r || z < c.z1 - r || z > c.z2 + r) return false;
  if (c.cloth) return covers(c, x, z);
  if (!c.outer) {
    const dx = x - max(c.x1, min(x, c.x2)),
      dz = z - max(c.z1, min(z, c.z2));
    return dx * dx + dz * dz < r * r;
  }
  const d = (x - c.cx) ** 2 + (z - c.cz) ** 2;
  return d < (c.outer + r) ** 2 && (!(c.inner > r) || d > (c.inner - r) ** 2);
}
export function resolve(p, c, r, ox = 0, oz = 0) {
  const x = p.x + ox,
    z = p.z + oz;
  if (!touches(c, x, z, r)) return;
  if (c.outer) {
    const dx = x - c.cx,
      dz = z - c.cz,
      d = sqrt(dx * dx + dz * dz);
    const target = c.inner && d < (c.outer + c.inner) * 0.5 ? c.inner - r : c.outer + r;
    if (d < 1e-7) {
      p.x += target;
      return;
    }
    p.x += dx * (target / d - 1);
    p.z += dz * (target / d - 1);
    return;
  }
  const dx = x - max(c.x1, min(x, c.x2)),
    dz = z - max(c.z1, min(z, c.z2)),
    d2 = dx * dx + dz * dz;
  if (d2 > 1e-8) {
    const push = r / sqrt(d2) - 1;
    p.x += dx * push;
    p.z += dz * push;
  } else {
    const l = x - c.x1,
      rr = c.x2 - x,
      t = z - c.z1,
      b = c.z2 - z,
      m = min(l, rr, t, b);
    if (m === l) p.x = c.x1 - r - ox;
    else if (m === rr) p.x = c.x2 + r - ox;
    else if (m === t) p.z = c.z1 - r - oz;
    else p.z = c.z2 + r - oz;
  }
}
// Clip the existing ray interval against the outer cylinder and remove the
// open centre of a ring. A camera, a paw and a sight line meet the same rim.
export function roundHit(c, ox, oz, dx, dz, lo, hi) {
  const x = ox - c.cx,
    z = oz - c.cz;
  const a = dx * dx + dz * dz;
  if (a < 1e-14) return covers(c, ox, oz) ? lo : Infinity;
  const b = x * dx + z * dz;
  const perp = (x * dz - z * dx) ** 2;
  const q = a * c.outer * c.outer - perp;
  if (q < 0) return Infinity;
  const w = sqrt(q);
  lo = max(lo, (-b - w) / a);
  hi = min(hi, (-b + w) / a);
  if (c.inner) {
    const k = a * c.inner * c.inner - perp;
    if (k > 0) {
      const u = sqrt(k);
      if (lo > (-b - u) / a && lo < (-b + u) / a) lo = (-b + u) / a;
    }
  }
  return lo <= hi ? lo : Infinity;
}
// A pitched roof is a convex volume bounded by the eaves and by up to
// four sloping half-spaces. The same planes are used by paws, sight lines
// and the camera. They are taken from the vertices used to draw the slates.
export function pitchRoof(c, eave, alongX, hip = 0) {
  const rise = c.top - eave;
  const runX = alongX ? hip : (c.x2 - c.x1) * 0.5;
  const runZ = alongX ? (c.z2 - c.z1) * 0.5 : hip;
  c.planes = [];
  const side = (x, z, d) => c.planes.push([x, z, eave + d]);
  if (runX) {
    const a = rise / runX;
    side(a, 0, -c.x1 * a);
    side(-a, 0, c.x2 * a);
  }
  if (runZ) {
    const a = rise / runZ;
    side(0, a, -c.z1 * a);
    side(0, -a, c.z2 * a);
  }
  c.eave = eave;
  return c;
}
export function topAt(c, x, z) {
  if (c.cloth) return clothTop(c, x, z);
  let h = c.top;
  if (c.planes) {
    x = Math.max(c.x1, Math.min(c.x2, x));
    z = Math.max(c.z1, Math.min(c.z2, z));
    for (const p of c.planes) h = Math.min(h, p[0] * x + p[1] * z + p[2]);
  }
  return h;
}
// The broad phase in rayColliders has already clipped to the enclosing box.
export function pitchedHit(c, ox, oy, oz, dx, dy, dz, lo, hi) {
  for (const [x, z, b] of c.planes) {
    // y(t) <= x(t)*x + z(t)*z + b
    const rate = dy - dx * x - dz * z;
    const excess = ox * x + oz * z + b - oy;
    if (Math.abs(rate) < 1e-10) {
      if (excess < 0) return Infinity;
    } else if (rate < 0) lo = Math.max(lo, excess / rate);
    else hi = Math.min(hi, excess / rate);
    if (lo > hi) return Infinity;
  }
  return lo;
}
// Triangulated raised fabric. Store the inverse horizontal transform of
// each triangle for both footprint queries and camera casts.
export function coverWithMesh(c, xyz, indices) {
  c.cloth = [];
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i],
      b = 3 * indices[i + 1],
      d = 3 * indices[i + 2];
    const x = xyz[a],
      y = xyz[a + 1],
      z = xyz[a + 2];
    const ux = xyz[b] - x,
      uy = xyz[b + 1] - y,
      uz = xyz[b + 2] - z;
    const vx = xyz[d] - x,
      vy = xyz[d + 1] - y,
      vz = xyz[d + 2] - z;
    const det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-8) continue;
    const ax = vz / det,
      az = -vx / det,
      bx = -uz / det,
      bz = ux / det;
    const m = ax * uy + bx * vy,
      n = az * uy + bz * vy;
    const tri = {
      x0: min(x, x + ux, x + vx) - 0.00001,
      x1: max(x, x + ux, x + vx) + 0.00001,
      z0: min(z, z + uz, z + vz) - 0.00001,
      z1: max(z, z + uz, z + vz) + 0.00001,
      x,
      z,
      ax,
      az,
      bx,
      bz,
      m,
      n,
      b: y - m * x - n * z,
    };
    c.cloth.push(tri);
  }
  return c;
}
function inside(t, x, z) {
  if (x < t.x0 || x > t.x1 || z < t.z0 || z > t.z1) return false;
  const u = (x - t.x) * t.ax + (z - t.z) * t.az;
  if (u < -0.000001) return false;
  const v = (x - t.x) * t.bx + (z - t.z) * t.bz;
  return v >= -0.000001 && u + v <= 1.000001;
}
function clothTop(c, x, z) {
  for (const t of c.cloth) if (inside(t, x, z)) return t.m * x + t.n * z + t.b + 0.006;
  return -Infinity;
}
export function clothHit(c, ox, oy, oz, dx, dy, dz, lo, hi) {
  let result = Infinity;
  for (const p of c.cloth) {
    const a = dy - p.m * dx - p.n * dz;
    if (Math.abs(a) < 1e-8) continue;
    const t = (p.m * ox + p.n * oz + p.b - oy) / a;
    if (c.underside && a > 0) {
      const h = t - c.underside / a;
      if (h >= lo && h <= hi && h < result && inside(p, ox + dx * h, oz + dz * h)) result = h;
    }
    if (t >= lo && t <= hi && t < result && inside(p, ox + dx * t, oz + dz * t)) result = t;
  }
  return result;
}
export const bottomAt = (c, x, z) => (c.cloth ? clothTop(c, x, z) - (c.underside ?? 0.026) : c.bot);

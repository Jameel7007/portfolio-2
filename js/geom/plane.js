// Plane geometry used by the hero floor and the chapter figures.
//
// `intersect`, `hankin`, `regular` and `starOutline` are carried over from
// Mashrabiya Light (index.html, "The four lattices"). `circleCircle` follows
// From the Point (src/geometry/circle.ts). Everything here is plain numbers:
// points are [x, y] arrays, y grows downward as on screen.

export const TAU = Math.PI * 2;
export const SQRT2 = Math.SQRT2;

/** Where the line through p along d meets the line through q along e. */
export function intersect(p, d, q, e) {
  const den = d[0] * e[1] - d[1] * e[0];
  const t = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den;
  return [p[0] + d[0] * t, p[1] + d[1] * t];
}

/** A regular n-gon: centre, circumradius R, first vertex at angle a0. */
export function regular(cx, cy, n, R, a0) {
  const v = [];
  for (let k = 0; k < n; k++) {
    const a = a0 + (k * TAU) / n;
    v.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  return v;
}

/**
 * Hankin's "polygons in contact". From the middle of every edge of a polygon
 * two rays go into it, each at the contact angle `theta` to the edge. A ray
 * stops where it meets the ray from the next edge.
 *
 * Returns the edge midpoints, the meeting points (pts[k] lies between
 * mids[k] and mids[k + 1], beside polygon corner k + 1) and the segments.
 */
export function hankin(poly, theta) {
  const n = poly.length;
  const mids = [], tans = [], segs = [], pts = [];
  for (let k = 0; k < n; k++) {
    const a = poly[k], b = poly[(k + 1) % n];
    mids.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
    tans.push([dx / l, dy / l]);
  }
  const c = Math.cos(theta), s = Math.sin(theta);
  for (let k = 0; k < n; k++) {
    const k1 = (k + 1) % n, t0 = tans[k], t1 = tans[k1];
    const d0 = [c * t0[0] - s * t0[1], c * t0[1] + s * t0[0]];
    const d1 = [-c * t1[0] - s * t1[1], -c * t1[1] + s * t1[0]];
    const P = intersect(mids[k], d0, mids[k1], d1);
    segs.push([mids[k], P], [mids[k1], P]);
    pts.push(P);
  }
  return { mids, pts, segs };
}

/** The star a Hankin motif leaves in the middle of its polygon. */
export function starOutline(h) {
  const out = [];
  for (let k = 0; k < h.mids.length; k++) out.push(h.mids[k], h.pts[k]);
  return out;
}

/** The two points where two circles cross (none if they do not). */
export function circleCircle(c1, r1, c2, r2) {
  const dx = c2[0] - c1[0], dy = c2[1] - c1[1], d = Math.hypot(dx, dy);
  if (d < 1e-9 || d > r1 + r2 || d < Math.abs(r1 - r2)) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const ux = dx / d, uy = dy / d;
  const fx = c1[0] + a * ux, fy = c1[1] + a * uy;
  return [[fx - h * uy, fy + h * ux], [fx + h * uy, fy - h * ux]];
}

export function centroid(poly) {
  let x = 0, y = 0;
  for (const p of poly) { x += p[0]; y += p[1]; }
  return [x / poly.length, y / poly.length];
}

/**
 * The 4.8.8 field Rosette in Tesserae lays: regular octagons and squares, with
 * Hankin's lines at a contact angle of 67.5 degrees, which turns every octagon
 * into a true {8/3} star.
 *
 *   P        the period: distance between neighbouring octagon centres.
 *            The polygon edge is P / (1 + sqrt 2).
 *   origin   an octagon centre, in pixels
 *   bounds   { x0, y0, x1, y1 } to cover
 *
 * Returns
 *   faces    the pieces: { kind: 'star8' | 'star4' | 'hex', poly, c: [x, y], i, j }
 *   grid     the octagon and square edges (the underdrawing), as segments
 *   ink      Hankin's lines, as segments
 */
export function field488(P, origin, bounds, theta = (67.5 * Math.PI) / 180) {
  const a = P / (1 + SQRT2);
  const Roct = a / (2 * Math.sin(Math.PI / 8));
  const Rsq = a / SQRT2;
  const i0 = Math.floor((bounds.x0 - origin[0]) / P) - 1, i1 = Math.ceil((bounds.x1 - origin[0]) / P) + 1;
  const j0 = Math.floor((bounds.y0 - origin[1]) / P) - 1, j1 = Math.ceil((bounds.y1 - origin[1]) / P) + 1;

  const faces = [], grid = [], ink = [];
  // The three pieces that meet at each corner of the tiling join into one hexagon.
  const corners = new Map();
  const key = (p) => `${Math.round(p[0] * 8)},${Math.round(p[1] * 8)}`;
  const noteCorners = (poly, h) => {
    const n = poly.length;
    for (let k = 0; k < n; k++) {
      const v = poly[(k + 1) % n], id = key(v);
      let c = corners.get(id);
      if (!c) corners.set(id, (c = { v, pts: [] }));
      c.pts.push(h.mids[k], h.pts[k], h.mids[(k + 1) % n]);
    }
  };

  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const cx = origin[0] + i * P, cy = origin[1] + j * P;
    const oct = regular(cx, cy, 8, Roct, Math.PI / 8);
    const ho = hankin(oct, theta);
    faces.push({ kind: 'star8', poly: starOutline(ho), c: [cx, cy], i, j });
    for (let k = 0; k < 8; k++) grid.push([oct[k], oct[(k + 1) % 8]]);
    ink.push(...ho.segs);
    noteCorners(oct, ho);

    const sx = cx + P / 2, sy = cy + P / 2;
    const sq = regular(sx, sy, 4, Rsq, 0);
    const hs = hankin(sq, theta);
    faces.push({ kind: 'star4', poly: starOutline(hs), c: [sx, sy], i, j });
    ink.push(...hs.segs);
    noteCorners(sq, hs);
  }

  for (const { v, pts } of corners.values()) {
    if (pts.length !== 9) continue; // a corner at the edge of the patch: its neighbours are missing
    const seen = new Set(), ring = [];
    for (const p of pts) { const id = key(p); if (!seen.has(id)) { seen.add(id); ring.push(p); } }
    ring.sort((p, q) => Math.atan2(p[1] - v[1], p[0] - v[0]) - Math.atan2(q[1] - v[1], q[0] - v[0]));
    faces.push({ kind: 'hex', poly: ring, c: v, i: 0, j: 0 });
  }
  return { faces, grid, ink, edge: a, Roct };
}

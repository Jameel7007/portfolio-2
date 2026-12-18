// Chapter 6, Mashrabiya Light: a lattice, and the light it lets through.
//
// The lattice is the twelve-pointed one from Mashrabiya Light: dodecagons,
// hexagons and squares in contact (4.6.12), with Hankin's lines at 60 degrees.
// It is drawn twice, the way a drawing board would show it. Above, the screen
// in elevation. Below, the floor in plan, with the light that comes through
// the openings. A point at height z on the screen lands on the floor
// z / tan(altitude) away, in the direction the sun is shining, so the patch of
// light is the screen sheared and stretched: one straight-line map.

import { hankin, regular, starOutline } from '../geom/plane.js';
import { clamp, span, easeInOut, setNote } from './svg.js';

const CEDAR = '#5c4330';
const DAYLIGHT = '#fffdf6';
const FLOOR = '#cdc8bd';
const GLASS = { amber: '#e0a03a', turquoise: '#2a9a94', lapis: '#2c4fa0', ruby: '#a3262c' };

// The screen, in its own units, origin at its top left.
const SW = 344, SH = 248;

function buildLattice() {
  const a = 22, D = (3 + Math.sqrt(3)) * a, theta = Math.PI / 3;
  const R12 = a / (2 * Math.sin(Math.PI / 12));
  const mid = [SW / 2, SH / 2];
  const at = (i, j) => [mid[0] + (i + j / 2) * D, mid[1] + (j * D * Math.sqrt(3)) / 2];
  const near = (p, m) => p[0] > -m && p[0] < SW + m && p[1] > -m && p[1] < SH + m;
  const about = (p, c, s) => [c[0] + (p[0] - c[0]) * s, c[1] + (p[1] - c[1]) * s];
  const out = { bars: [], spokes: [], solids: [], glass: [] };

  for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) {
    const c = at(i, j);
    if (near(c, R12)) {
      const h = hankin(regular(c[0], c[1], 12, R12, Math.PI / 12), theta);
      out.bars.push(...h.segs);
      // the rosette's heart: a small star, with a spoke to the middle of each side
      const heart = starOutline(h).map((p) => about(p, c, 0.36));
      const centre = i === 0 && j === 0;
      if (centre) out.glass.push({ poly: heart, colour: GLASS.amber });
      else out.solids.push(heart);
      if (centre) out.bars.push(...heart.map((p, k) => [p, heart[(k + 1) % heart.length]]));
      for (const m of h.mids) out.spokes.push([about(m, c, 0.36), m]);
    }
    for (const [di, dj] of [[1, 0], [0, 1], [-1, 1]]) { // a square between each pair of neighbours
      const d = at(i + di, j + dj), m = [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2];
      if (!near(m, a)) continue;
      const h = hankin(regular(m[0], m[1], 4, a / Math.SQRT2, Math.atan2(d[1] - c[1], d[0] - c[0]) + Math.PI / 4), theta);
      out.bars.push(...h.segs);
      out.solids.push(starOutline(h));
    }
    for (const [p, q] of [[[1, 0], [0, 1]], [[0, 1], [-1, 1]]]) { // a hexagon in each triangle of three
      const b = at(i + p[0], j + p[1]), d = at(i + q[0], j + q[1]);
      const g = [(c[0] + b[0] + d[0]) / 3, (c[1] + b[1] + d[1]) / 3];
      if (!near(g, a)) continue;
      const h = hankin(regular(g[0], g[1], 6, a, 0), theta);
      out.bars.push(...h.segs);
      // the six hexagrams round the central rosette are glazed, as in the original
      if (Math.hypot(g[0] - mid[0], g[1] - mid[1]) < D * 0.7) out.glass.push({ poly: starOutline(h), colour: GLASS.turquoise });
    }
  }
  return out;
}

function trace(ctx, poly) {
  ctx.beginPath();
  poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
}
function strokeAll(ctx, segs) {
  ctx.beginPath();
  for (const [p, q] of segs) { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
  ctx.stroke();
}
// The wood: bars, half-width spokes, solid stars.
function drawWood(ctx, lattice, colour) {
  ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.lineWidth = 4.2; strokeAll(ctx, lattice.bars);
  ctx.lineWidth = 2.2; strokeAll(ctx, lattice.spokes);
  for (const solid of lattice.solids) { trace(ctx, solid); ctx.fill(); }
  ctx.lineWidth = 7; ctx.strokeRect(0, 0, SW, SH);
}

export function mount(box, note) {
  const canvas = document.createElement('canvas');
  box.append(canvas);
  const ctx = canvas.getContext('2d');
  const lattice = buildLattice();
  let px = 0, mask = null, elevation = null;

  function prepare() {
    const css = box.clientWidth || 600;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    px = Math.round(css * dpr);
    canvas.width = px; canvas.height = px;
    const k = px / 600;
    // The light mask: daylight where the screen is open, a tint where it is
    // glazed, nothing where there is wood.
    mask = document.createElement('canvas');
    mask.width = Math.round(SW * k); mask.height = Math.round(SH * k);
    const m = mask.getContext('2d');
    m.scale(k, k);
    m.fillStyle = DAYLIGHT; m.fillRect(0, 0, SW, SH);
    for (const pane of lattice.glass) { trace(m, pane.poly); m.fillStyle = pane.colour; m.fill(); }
    m.globalCompositeOperation = 'destination-out';
    drawWood(m, lattice, '#000');
    // The screen in elevation: glass, then wood.
    elevation = document.createElement('canvas');
    elevation.width = mask.width; elevation.height = mask.height;
    const e = elevation.getContext('2d');
    e.scale(k, k);
    for (const pane of lattice.glass) { trace(e, pane.poly); e.fillStyle = pane.colour; e.fill(); }
    drawWood(e, lattice, CEDAR);
  }

  function render(p) {
    if (!mask) prepare();
    const k = px / 600;
    const sx = (600 - SW) / 2, sy = 14; // where the screen stands on the sheet
    const floorY = sy + SH + 24;        // the floor line, below it
    const floor = { x: 14, y: floorY, w: 572, h: 600 - floorY - 12 };

    const appear = span(p, 0, 0.12);
    const day = easeInOut(span(p, 0.16, 0.96));
    const altitude = (66 - 30 * day) * Math.PI / 180;   // the sun gets lower
    const azimuth = (-16 + 44 * day) * Math.PI / 180;   // and moves round
    const reach = 1 / Math.tan(altitude);
    const dx = reach * Math.sin(azimuth), dy = reach * Math.cos(azimuth);

    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, 600, 600);

    // The floor, in shade.
    ctx.globalAlpha = appear;
    ctx.fillStyle = FLOOR; ctx.fillRect(floor.x, floor.y, floor.w, floor.h);
    ctx.globalAlpha = 1;

    // The light: the mask, sheared and stretched by the sun's direction.
    const lit = span(p, 0.08, 0.2);
    if (lit > 0) {
      ctx.save();
      ctx.beginPath(); ctx.rect(floor.x, floor.y, floor.w, floor.h); ctx.clip();
      ctx.globalAlpha = lit;
      // screen point (x, y) has height z = SH - y; it lands at (sx + x + z*dx, floorY + z*dy)
      ctx.transform(1, 0, -dx, -dy, sx + SH * dx, floorY + SH * dy);
      ctx.drawImage(mask, 0, 0, SW, SH);
      ctx.restore();
    }

    // Projection lines from the top corners of the screen to where they land.
    const corners = [[sx, sy], [sx + SW, sy]];
    ctx.globalAlpha = 0.75 * lit;
    ctx.strokeStyle = '#7b2b2f'; ctx.lineWidth = 1; ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (const [cx, cy] of corners) { ctx.moveTo(cx, cy); ctx.lineTo(cx + SH * dx, floorY + SH * dy); }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    // The floor's outline, and the wall the screen stands in.
    ctx.globalAlpha = appear;
    ctx.strokeStyle = '#1f1a19'; ctx.lineWidth = 1.2;
    ctx.strokeRect(floor.x, floor.y, floor.w, floor.h);
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(floor.x, floor.y); ctx.lineTo(sx, floor.y); ctx.moveTo(sx + SW, floor.y); ctx.lineTo(floor.x + floor.w, floor.y); ctx.stroke();
    ctx.drawImage(elevation, sx, sy, SW, SH);
    // Labels, as on a drawing: which view is which.
    ctx.fillStyle = '#5a534b'; ctx.font = '13px "Spline Sans Mono", ui-monospace, Menlo, monospace'; ctx.textBaseline = 'top';
    ctx.fillText('ELEVATION', floor.x, sy);
    ctx.fillText('PLAN', floor.x + 8, floor.y + 8);
    ctx.globalAlpha = 1;

    const alt = Math.round(altitude * 180 / Math.PI), az = Math.round(azimuth * 180 / Math.PI);
    setNote(note, p < 0.16 ? 'The screen above, the floor below' : 'The sun gets lower and the light reaches further',
      `sun ${alt}° high, ${az < 0 ? `${-az}° left` : `${az}° right`}`);
  }
  return { render, resize() { mask = null; } };
}

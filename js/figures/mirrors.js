// Chapter 5, Order in Space: one point and three mirrors.
//
// Order in Space builds every solid from a point reflected in three mirrors.
// This is the same construction in the plane. The mirrors are the sides of a
// triangle with angles 45, 45 and 90 degrees. The point is joined to its own
// reflections by dropping a perpendicular to each mirror. Where the point
// stands decides the tiling: on the right angle it gives squares; at the centre
// of the triangle's inscribed circle, equally far from all three mirrors, it
// gives the regular 4.8.8 of octagons and squares.

import { COLOR, svgRoot, el, span, ease, easeInOut, setNote } from './svg.js';

const UNIT = 75;        // pixels per unit; a mirror cell is 2 units square
const CELLS = 4;        // 4 x 4 cells fill the 600 x 600 figure
const BASE = [5, 5];    // centre of the cell that holds the first triangle

export function mount(box, note) {
  const svg = svgRoot(box, '0 0 600 600');
  const thin = { 'vector-effect': 'non-scaling-stroke' };

  // All the mirror lines of the pattern: the cell sides, mid-lines and diagonals.
  let d = '';
  for (let k = 0; k <= CELLS * 2; k++) d += `M${k * UNIT} 0V600M0 ${k * UNIT}H600`;
  for (let k = -CELLS; k <= CELLS; k++) d += `M${k * 2 * UNIT} 0L${k * 2 * UNIT + 600} 600M${k * 2 * UNIT + 600} 0L${k * 2 * UNIT} 600`;
  const mirrors = el('path', { d, stroke: COLOR.madder, 'stroke-width': 0.8, opacity: 0, ...thin }, svg);
  const edges = el('path', { d: '', stroke: COLOR.ink, 'stroke-width': 1.7, ...thin }, svg);
  const images = el('path', { d: '', fill: COLOR.ink }, svg);
  // The first triangle: corner (4,4), mid-side (5,4), cell centre (5,5).
  const tri = [[4, 4], [5, 4], [5, 5]].map(([x, y]) => `${x * UNIT} ${y * UNIT}`).join('L');
  const triangle = el('path', { d: `M${tri}Z`, stroke: COLOR.madder, 'stroke-width': 2, fill: 'rgba(123, 43, 47, 0.08)', ...thin }, svg);
  const ring = el('circle', { r: 8.5, stroke: COLOR.ink, 'stroke-width': 1.2, ...thin }, svg);
  const point = el('circle', { r: 5, fill: COLOR.brass }, svg);

  // The eight ways a square can be turned and flipped, about its centre.
  const D4 = [[1, 0, 0, 1], [-1, 0, 0, 1], [1, 0, 0, -1], [-1, 0, 0, -1], [0, 1, 1, 0], [0, -1, 1, 0], [0, 1, -1, 0], [0, -1, -1, 0]];
  const copies = [];
  for (let j = 0; j < CELLS; j++) for (let i = 0; i < CELLS; i++) for (const m of D4) {
    const cx = 2 * i + 1, cy = 2 * j + 1;
    copies.push({ m, cx, cy, d: Math.hypot(cx - BASE[0], cy - BASE[1]) + (m === D4[0] ? 0 : 0.5) });
  }
  const far = Math.max(...copies.map((c) => c.d));
  const place = (c, x, y) => {
    const rx = x - BASE[0], ry = y - BASE[1];
    return [(c.cx + c.m[0] * rx + c.m[1] * ry) * UNIT, (c.cy + c.m[2] * rx + c.m[3] * ry) * UNIT];
  };

  const inradius = (2 - Math.SQRT2) / 2;
  const START = [5, 4], END = [5 - inradius, 4 + inradius];

  // Once the figure is finished, the reader can hold the point: wherever the
  // pointer is, it is folded back into the first triangle by the same mirrors.
  let held = null, lastP = 0;
  const canHover = window.matchMedia('(hover: hover)').matches;
  function fold(x, y) {
    let u = Math.abs((((x - BASE[0] + 1) % 2) + 2) % 2 - 1), v = Math.abs((((y - BASE[1] + 1) % 2) + 2) % 2 - 1);
    if (v > u) [u, v] = [v, u];          // now 0 <= v <= u <= 1: one eighth of the cell
    return [BASE[0] - v, BASE[1] - u];   // the first triangle: corner (4,4), mid-side (5,4), centre (5,5)
  }
  svg.addEventListener('pointermove', (event) => {
    if (lastP < 0.97 || event.pointerType === 'touch') return;
    const r = svg.getBoundingClientRect();
    held = fold(((event.clientX - r.left) / r.width) * 8, ((event.clientY - r.top) / r.height) * 8);
    render(lastP);
  });
  svg.addEventListener('pointerleave', () => { if (held) { held = null; render(lastP); } });

  function render(p) {
    lastP = p;
    if (p < 0.97) held = null;
    const q = easeInOut(span(p, 0.52, 0.95));
    const gx = held ? held[0] : START[0] + (END[0] - START[0]) * q, gy = held ? held[1] : START[1] + (END[1] - START[1]) * q;
    // Feet of the perpendiculars from the point to the three mirrors.
    const feet = [[gx, 4], [5, gy], [(gx + gy) / 2, (gx + gy) / 2]];

    triangle.setAttribute('opacity', ease(span(p, 0, 0.1)));
    mirrors.setAttribute('opacity', 0.38 * span(p, 0.12, 0.3));
    const reach = span(p, 0.16, 0.46) * (far + 0.6);
    const inkReach = span(p, 0.26, 0.52) * (far + 0.6);

    let dots = '', lines = '';
    for (const c of copies) {
      if (c.d <= reach) {
        const [x, y] = place(c, gx, gy);
        dots += `M${(x - 2.6).toFixed(1)} ${y.toFixed(1)}a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0`;
      }
      if (c.d <= inkReach) {
        const [x, y] = place(c, gx, gy);
        for (const f of feet) {
          const [fx, fy] = place(c, f[0], f[1]);
          if (Math.abs(fx - x) + Math.abs(fy - y) > 0.05) lines += `M${x.toFixed(1)} ${y.toFixed(1)}L${fx.toFixed(1)} ${fy.toFixed(1)}`;
        }
      }
    }
    images.setAttribute('d', dots);
    edges.setAttribute('d', lines);

    const appear = ease(span(p, 0.06, 0.14));
    point.setAttribute('cx', gx * UNIT); point.setAttribute('cy', gy * UNIT); point.setAttribute('r', 5 * appear);
    ring.setAttribute('cx', gx * UNIT); ring.setAttribute('cy', gy * UNIT); ring.setAttribute('opacity', appear);

    if (held) {
      // distances from the point to the three mirrors, in units of the short side
      const d = [gy - 4, 5 - gx, (gx - gy) / Math.SQRT2].map((v) => Math.abs(v).toFixed(2));
      setNote(note, 'You are holding the point', `to the mirrors: ${d.join(' · ')}`);
      return;
    }
    const stage = p < 0.14 ? 'Three mirrors and a point'
      : p < 0.5 ? 'The point, reflected'
      : q < 0.999 ? 'Move the point and the tiling changes'
      : canHover ? 'Equally far from all three mirrors. Now move it yourself.' : 'Equally far from all three mirrors';
    setNote(note, stage, p < 0.14 ? '45° · 45° · 90°' : q <= 0.001 ? '4.4.4.4' : q < 0.999 ? '4.8.8, unequal sides' : '4.8.8, regular');
  }
  return { render };
}

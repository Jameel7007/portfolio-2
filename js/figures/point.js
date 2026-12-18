// Chapter 1, From the Point: a line being drawn.
//
// One radius R. A circle from the point. A second circle from any point on the
// first: the two cross at the nodes of the vesica, sqrt(3)/2 * R above and
// below the line of centres. Each node is the centre of the next circle, and
// so on round. Six circles round one leave a six-petalled rose.

import { circleCircle } from '../geom/plane.js';
import { COLOR, svgRoot, el, drawable, circlePath, span, ease, setNote } from './svg.js';

export function mount(box, note) {
  const svg = svgRoot(box, '0 0 600 600');
  const O = [300, 300], R = 136;
  const line = { stroke: COLOR.madder, 'stroke-width': 1.25 };
  const construction = el('g', {}, svg);
  const inked = el('g', {}, svg);

  // The six centres, found the way a compass finds them: each is where the
  // last circle crosses the first.
  const centres = [[O[0] + R, O[1]]];
  for (let k = 1; k < 6; k++) {
    const prev = centres[k - 1];
    const hits = circleCircle(O, R, prev, R);
    // of the two crossings, take the one further round (not the one we came from)
    const before = centres[k - 2];
    const next = hits.find((h) => !before || Math.hypot(h[0] - before[0], h[1] - before[1]) > 1) || hits[0];
    centres.push(k === 1 ? hits[1] : next);
  }
  const nodes = circleCircle(O, R, centres[0], R);

  const radius = drawable(construction, `M${O[0]} ${O[1]}L${centres[0][0]} ${centres[0][1]}`, line);
  const first = drawable(construction, circlePath(O, R, 0), line);
  const ring = centres.map((c) => drawable(construction, circlePath(c, R, Math.atan2(O[1] - c[1], O[0] - c[0])), line));

  // Petal k lies between the point and centre k. Its two sides are arcs of the
  // circles centred on the neighbours either side.
  const petals = centres.map((c) => {
    const d = `M${O[0]} ${O[1]}A${R} ${R} 0 0 1 ${c[0].toFixed(2)} ${c[1].toFixed(2)}A${R} ${R} 0 0 1 ${O[0]} ${O[1]}Z`;
    return el('path', { d, fill: COLOR.tin, stroke: COLOR.ink, 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, inked);
  });
  const hexagon = drawable(inked, `M${centres.map((c) => `${c[0].toFixed(2)} ${c[1].toFixed(2)}`).join('L')}Z`, { stroke: COLOR.ink, 'stroke-width': 1.6 });

  const nodeDots = nodes.map((n) => el('circle', { cx: n[0], cy: n[1], r: 3.2, fill: COLOR.madder, opacity: 0 }, svg));
  const centreDots = centres.map((c) => el('circle', { cx: c[0], cy: c[1], r: 2.4, fill: COLOR.ink, opacity: 0 }, svg));
  const pointRing = el('circle', { cx: O[0], cy: O[1], r: 8.5, stroke: COLOR.ink, 'stroke-width': 1.2, 'vector-effect': 'non-scaling-stroke', opacity: 0 }, svg);
  const point = el('circle', { cx: O[0], cy: O[1], r: 5, fill: COLOR.brass }, svg);

  const label = el('text', { x: O[0] + R / 2, y: O[1] - 10, 'text-anchor': 'middle', 'font-family': 'var(--mono)', 'font-size': 15, fill: COLOR.madder, opacity: 0 }, svg);
  label.textContent = 'R';

  function render(p) {
    const pt = ease(span(p, 0, 0.05));
    point.setAttribute('r', (5 * pt).toFixed(2));
    pointRing.setAttribute('opacity', pt);
    radius(ease(span(p, 0.05, 0.12)));
    label.setAttribute('opacity', span(p, 0.09, 0.13) * (1 - span(p, 0.4, 0.46)));
    first(span(p, 0.12, 0.27));
    ring[0](span(p, 0.27, 0.4));
    const nodesOn = span(p, 0.39, 0.43);
    nodeDots.forEach((dot) => dot.setAttribute('opacity', nodesOn * (1 - span(p, 0.74, 0.8))));
    for (let k = 1; k < 6; k++) ring[k](span(p, 0.44 + (k - 1) * 0.06, 0.5 + (k - 1) * 0.06));
    centres.forEach((c, k) => centreDots[k].setAttribute('opacity', span(p, 0.27 + (k ? 0.17 + (k - 1) * 0.06 : 0) - 0.02, 0.27 + (k ? 0.17 + (k - 1) * 0.06 : 0))));
    hexagon(span(p, 0.74, 0.83));
    petals.forEach((petal, k) => petal.setAttribute('opacity', ease(span(p, 0.83 + k * 0.018, 0.86 + k * 0.018))));
    construction.setAttribute('opacity', 1 - 0.55 * span(p, 0.94, 1));

    const stage = p < 0.05 ? 'A point' : p < 0.12 ? 'One radius' : p < 0.27 ? 'The circle'
      : p < 0.44 ? 'A second circle: the vesica' : p < 0.74 ? 'Each crossing is the next centre'
      : p < 0.83 ? 'Six centres joined' : 'The sixfold rose';
    setNote(note, stage, p >= 0.39 && p < 0.74 ? 'nodes at ±√3⁄2 · R' : p >= 0.74 ? '7 circles, 1 radius' : '');
  }
  return { render };
}

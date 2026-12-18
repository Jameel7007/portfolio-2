// Chapter 4, Muqarnas: the plan before the vault.
//
// The lines are the Takht-i Sulayman plate's quarter plan as the Muqarnas
// project publishes them (docs/data/takht-plate-segments.json): 674 segments
// whose coordinates are exact numbers of the form a + b * (sqrt 2)/2. The
// plate records one quarter. Turning it three more times about the vault's
// centre gives the whole plan, which is what the craftsmen understood too.

import { COLOR, svgRoot, el, span, easeInOut, setNote } from './svg.js';

const HALF = Math.SQRT2 / 2;

export async function mount(box, note) {
  const response = await fetch('data/takht-plate-segments.json');
  const data = await response.json();
  const segments = data.segments.map(([xa, xb, ya, yb, xa2, xb2, ya2, yb2]) => {
    const s = [xa + xb * HALF, ya + yb * HALF, xa2 + xb2 * HALF, ya2 + yb2 * HALF];
    s.d = Math.hypot((s[0] + s[2]) / 2, (s[1] + s[3]) / 2);
    return s;
  });
  // Drawn from the vault's centre outward, as the tiers rise.
  segments.sort((a, b) => a.d - b.d);
  const parts = segments.map((s) => `M${s[0].toFixed(3)} ${s[1].toFixed(3)}L${s[2].toFixed(3)} ${s[3].toFixed(3)}`);
  const total = parts.length;

  // The quarter sits in the lower right, the vault's centre in the middle.
  const svg = svgRoot(box, '-12.7 -12.7 25.4 25.4');
  const stroke = { 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' };
  const defs = el('defs', {}, svg);
  const quarter = el('path', { id: 'plate-quarter', d: '', 'vector-effect': 'non-scaling-stroke' }, defs);
  const turns = [0, 1, 2, 3].map((k) => el('use', { href: '#plate-quarter', stroke: COLOR.ink, ...stroke, opacity: k ? 0 : 1 }, svg));
  const fresh = el('path', { d: '', stroke: COLOR.madder, 'stroke-width': 1.6, 'vector-effect': 'non-scaling-stroke' }, svg);
  const axes = el('path', { d: 'M-12.4 0H12.4M0 -12.4V12.4', stroke: COLOR.madder, 'stroke-width': 1, 'stroke-dasharray': '5 5', 'vector-effect': 'non-scaling-stroke', opacity: 0 }, svg);
  el('circle', { cx: 0, cy: 0, r: 0.24, fill: COLOR.brass }, svg);
  el('circle', { cx: 0, cy: 0, r: 0.42, stroke: COLOR.ink, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, svg);

  let drawn = -1;
  function render(p) {
    const n = Math.round(total * span(p, 0.02, 0.56));
    if (n !== drawn) {
      drawn = n;
      quarter.setAttribute('d', parts.slice(0, n).join(''));
      fresh.setAttribute('d', n < total ? parts.slice(Math.max(0, n - 28), n).join('') : '');
    }
    axes.setAttribute('opacity', 0.7 * span(p, 0.54, 0.6) * (1 - span(p, 0.93, 1)));
    let turned = 1;
    for (let k = 1; k < 4; k++) {
      const u = span(p, 0.58 + (k - 1) * 0.11, 0.69 + (k - 1) * 0.11);
      const angle = (k - 1 + easeInOut(u)) * 90;
      turns[k].setAttribute('transform', `rotate(${angle.toFixed(2)})`);
      turns[k].setAttribute('opacity', Math.min(1, u * 5));
      turns[k].setAttribute('stroke', u < 1 ? COLOR.madder : COLOR.ink);
      if (u >= 1) turned = k + 1;
    }
    const stage = n < total ? 'The quarter the plate records'
      : turned < 4 ? `Turned about the centre: ${turned} of 4`
      : 'The whole plan. The vault is raised from this.';
    setNote(note, stage, n < total ? `${n} of ${total} lines` : `${total} lines × ${turned}`);
  }
  return { render };
}

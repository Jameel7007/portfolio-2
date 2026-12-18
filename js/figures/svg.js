// Small helpers shared by the SVG figures.

export const NS = 'http://www.w3.org/2000/svg';
export const COLOR = {
  ink: '#1f1a19', madder: '#7b2b2f', brass: '#a87a26', gypsum: '#e7e5df', shade: '#d6d2c9',
  tin: '#e4d9c2', lapis: '#1a3473', turquoise: '#1b716e', slate: '#5a534b',
};

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** How far t is through the window [a, b], from 0 to 1. */
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const ease = (x) => 1 - Math.pow(1 - x, 3);
export const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function el(name, attrs = {}, parent) {
  const node = document.createElementNS(NS, name);
  for (const key in attrs) node.setAttribute(key, attrs[key]);
  if (parent) parent.append(node);
  return node;
}

export function svgRoot(box, viewBox) {
  const svg = el('svg', { viewBox, 'aria-hidden': 'true', focusable: 'false', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  box.append(svg);
  return svg;
}

/** A line that can be drawn part-way: call the returned function with 0 to 1. */
export function drawable(parent, d, attrs = {}) {
  // pathLength makes the whole path one unit long, so a dash of 1 with an
  // offset of (1 - amount) shows exactly that much of the line. (Not combined
  // with non-scaling strokes: browsers then measure the dash on screen and the
  // line stops short.)
  const path = el('path', { d, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1, ...attrs }, parent);
  let shown = -1;
  return (amount) => {
    const a = clamp(amount);
    if (a === shown) return;
    shown = a;
    if (a >= 1) path.removeAttribute('stroke-dasharray');
    else { path.setAttribute('stroke-dasharray', 1); path.setAttribute('stroke-dashoffset', (1 - a).toFixed(4)); }
    path.style.visibility = a <= 0 ? 'hidden' : 'visible';
  };
}

/** A full circle as a path that starts (and so is drawn from) the given angle. */
export function circlePath(c, r, from = 0) {
  const x0 = c[0] + r * Math.cos(from), y0 = c[1] + r * Math.sin(from);
  const x1 = c[0] - r * Math.cos(from), y1 = c[1] - r * Math.sin(from);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 1 1 ${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 1 1 ${x0.toFixed(2)} ${y0.toFixed(2)}`;
}

/** Two-part note under a figure: what is happening, and a number. */
export function setNote(note, left, right = '') {
  if (!note) return;
  if (!note.firstElementChild) { note.textContent = ''; note.append(document.createElement('span'), document.createElement('span')); }
  if (note.children[0].textContent !== left) note.children[0].textContent = left;
  if (note.children[1].textContent !== right) note.children[1].textContent = right;
}

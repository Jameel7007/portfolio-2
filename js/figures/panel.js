// Chapters 2 and 3: Rosette in Tesserae and the Zellige Configurator.
//
// The pieces are real. data/rosette-panel.json is the smallest panel the
// zellige engine makes (size 7, Moorish medallion, 4,865 pieces), exported by
// tools/export-rosette.mjs: every piece's outline, its glaze, the stage it
// belongs to, and the order it is laid in. Nothing here invents a shape.
//
//   mountLaying   lays the pieces in the engine's order, on its schedule
//   mountGlazing  repaints the laid panel in other glazes without touching a cut

import { clamp, span, setNote } from './svg.js';

const MADDER = 'rgba(123, 43, 47,';
const BED = '#d9d4c9';

let loading = null;
function loadPanel() {
  loading ||= fetch('data/rosette-panel.json').then((r) => r.json()).then((data) => {
    const paths = data.pieces.map((piece) => {
      const path = new Path2D();
      for (let i = 2; i < piece.length; i += 2) {
        const x = piece[i] / 100, y = piece[i + 1] / 100;
        i === 2 ? path.moveTo(x, y) : path.lineTo(x, y);
      }
      path.closePath();
      return path;
    });
    return { ...data, paths };
  });
  return loading;
}

function rand(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}
// The same glaze, a little lighter or darker from piece to piece.
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 + amount, lift = amount > 0 ? 255 * amount * 0.25 : 0;
  const ch = (v) => Math.round(clamp(v * f + lift, 0, 255));
  return `rgb(${ch(n >> 16)},${ch((n >> 8) & 255)},${ch(n & 255)})`;
}
function fillsFor(panel, palette) {
  return panel.pieces.map((piece, i) => {
    const key = panel.keys[piece[0]];
    const range = key === 'K' ? 0.05 : key === 'W' ? 0.045 : 0.085;
    return shade(palette[key], (rand(i + 11) - 0.5) * 2 * range);
  });
}

function makeCanvas(box) {
  const canvas = document.createElement('canvas');
  box.append(canvas);
  const ctx = canvas.getContext('2d');
  const size = () => {
    const css = box.clientWidth || 600;
    const dpr = Math.min(window.devicePixelRatio || 1, css > 500 ? 2 : 2.5);
    const px = Math.round(css * dpr);
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; }
    return px;
  };
  return { canvas, ctx, size };
}

// Units to pixels: the panel is `side` units wide and sits inside a small margin.
function frame(ctx, px, side) {
  const scale = px / (side * 1.05);
  ctx.setTransform(scale, 0, 0, scale, px / 2, px / 2);
  return scale;
}

// The mortar bed with the setter's red underdrawing: circles, rays and the frame.
function drawBed(ctx, px, panel) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, px, px);
  const scale = frame(ctx, px, panel.side);
  const half = panel.side / 2;
  ctx.fillStyle = BED;
  ctx.fillRect(-half, -half, panel.side, panel.side);
  ctx.lineWidth = 1 / scale;
  for (const [r, strong] of panel.sinopia.circles) {
    ctx.strokeStyle = `${MADDER}${strong ? 0.6 : 0.32})`;
    ctx.beginPath(); ctx.arc(0, 0, r / 100, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = `${MADDER}0.3)`;
  ctx.beginPath();
  for (const line of panel.sinopia.lines) {
    for (let i = 0; i < line.length; i += 2) i ? ctx.lineTo(line[i] / 100, line[i + 1] / 100) : ctx.moveTo(line[i] / 100, line[i + 1] / 100);
  }
  ctx.stroke();
  ctx.strokeStyle = `${MADDER}0.6)`;
  for (const [x0, y0, x1, y1] of panel.sinopia.rects) ctx.strokeRect(x0 / 100, y0 / 100, (x1 - x0) / 100, (y1 - y0) / 100);
}

function offscreen(px) {
  const c = document.createElement('canvas');
  c.width = px; c.height = px;
  return c;
}

// ───────────── Chapter 2: laying ─────────────
export async function mountLaying(box, note) {
  const panel = await loadPanel();
  const { ctx, size } = makeCanvas(box);
  const fills = fillsFor(panel, panel.palette);
  const total = panel.count;
  let px = 0, bed = null, laid = null, laidCtx = null, laidCount = 0;

  function prepare() {
    px = size();
    bed = offscreen(px); drawBed(bed.getContext('2d'), px, panel);
    laid = offscreen(px); laidCtx = laid.getContext('2d');
    laidCount = 0;
  }
  function layTo(n) {
    if (n < laidCount) { laidCtx.setTransform(1, 0, 0, 1, 0, 0); laidCtx.clearRect(0, 0, px, px); laidCount = 0; }
    frame(laidCtx, px, panel.side);
    for (let i = laidCount; i < n; i++) { laidCtx.fillStyle = fills[i]; laidCtx.fill(panel.paths[i]); }
    laidCount = n;
  }
  function render(p) {
    if (!bed) prepare();
    // Rosette's schedule: a piece's start time goes as (i / N) ^ 0.42, so the
    // number laid by time t goes as t ^ (1 / 0.42): slow at the centre, then fast.
    const t = span(p, 0.03, 0.94);
    let n = Math.round(total * Math.pow(t, 1 / 0.42));
    if (t > 0 && n < 1) n = 1;
    layTo(n);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.drawImage(bed, 0, 0);
    ctx.drawImage(laid, 0, 0);
    const stage = n === 0 ? 'The mortar bed and the underdrawing'
      : n >= total ? 'Laid' : panel.stages[panel.pieces[n - 1][1]];
    setNote(note, stage, `${n.toLocaleString('en')} of ${total.toLocaleString('en')} pieces`);
  }
  return { render, resize() { bed = null; } };
}

// ───────────── Chapter 3: glazing ─────────────
// Three sets of glazes for the same cut. The first is Rosette's own. The second
// is the README's example (lapis replaced with a red). The third is the Isfahan
// set from Endless Rose.
const COLOURWAYS = [
  { name: 'Fez, as Rosette lays it', change: {} },
  { name: 'Lapis replaced with red', change: { B: '#7a1f2b' } },
  { name: 'Isfahan, from Endless Rose', change: { W: '#f0e8d6', K: '#142a4c', B: '#1f4f9e', T: '#2a9a94', G: '#2c7a58', O: '#d1a02a', R: '#a0412f', A: '#e3c47a' } },
];

export async function mountGlazing(box, note) {
  const panel = await loadPanel();
  const { ctx, size } = makeCanvas(box);
  let px = 0, sheets = [];

  // The tally under the figure: one row per glaze. The counts never change.
  const tally = document.createElement('ul');
  tally.className = 'tally mono';
  const swatches = {};
  for (const key of panel.keys) {
    const row = document.createElement('li');
    const swatch = document.createElement('i');
    swatches[key] = swatch;
    const name = document.createElement('span'); name.textContent = panel.names[key];
    const count = document.createElement('span'); count.textContent = panel.byKey[key].toLocaleString('en');
    row.append(swatch, name, count);
    tally.append(row);
  }
  (note || box).after(tally);

  function sheet(index) {
    if (sheets[index]) return sheets[index];
    const palette = { ...panel.palette, ...COLOURWAYS[index].change };
    const canvas = offscreen(px);
    const c = canvas.getContext('2d');
    drawBed(c, px, panel);
    frame(c, px, panel.side);
    const fills = fillsFor(panel, palette);
    for (let i = 0; i < panel.count; i++) { c.fillStyle = fills[i]; c.fill(panel.paths[i]); }
    return (sheets[index] = canvas);
  }

  let shownSet = -1;
  function render(p) {
    const next = size();
    if (next !== px) { px = next; sheets = []; }
    // Two changes. Each is a circle opening from the centre, like the compass.
    const s = clamp(p, 0, 0.9999) * 2;
    const from = Math.floor(s);
    const f = span(s - from, 0.16, 0.86);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, px, px);
    ctx.drawImage(sheet(from), 0, 0);
    if (f > 0) {
      const r = f * px * 0.74;
      ctx.save();
      ctx.beginPath(); ctx.arc(px / 2, px / 2, r, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(sheet(from + 1), 0, 0);
      ctx.restore();
      if (f < 1) {
        ctx.strokeStyle = '#7b2b2f'; ctx.lineWidth = Math.max(1.5, px / 420);
        ctx.beginPath(); ctx.arc(px / 2, px / 2, r, 0, Math.PI * 2); ctx.stroke();
      }
    }
    const set = f >= 0.5 ? from + 1 : from;
    if (set !== shownSet) {
      shownSet = set;
      const palette = { ...panel.palette, ...COLOURWAYS[set].change };
      for (const key of panel.keys) swatches[key].style.background = palette[key];
    }
    setNote(note, COLOURWAYS[set].name, 'pieces cut again: 0');
  }
  return { render, resize() { sheets = []; px = 0; } };
}

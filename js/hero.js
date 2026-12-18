// The hero: a zellige floor set out and laid from one point.
//
// The order is the order of the craft. A point is marked. A compass swings a
// circle from it. The 4.8.8 grid is struck in red. Hankin's lines are inked.
// Then the glazed pieces land, ring by ring, on the schedule Rosette in
// Tesserae uses. Far from the point the work is left unfinished on purpose, so
// the finished frame shows every stage at once: tile, ink, underdrawing, bare
// plaster.
//
// The whole picture is a pure function of one number, t (seconds since the
// start). Playing it is counting t up; relaying the floor from another point
// is counting t back down to zero, moving the point, and counting up again.

import { field488, TAU } from './geom/plane.js';

// Rosette's glazes (src/pattern/palette.js).
const GLAZE = { W: '#e4d9c2', K: '#1f1a19', B: '#1a3473', T: '#1b716e', O: '#a8721f', A: '#d3a64e' };
const MADDER = '123, 43, 47';
const INK = '31, 26, 25';
const BRASS = '#a87a26';

const T_POINT = [0.15, 0.6];     // the point is marked
const T_RADIUS = [0.55, 0.95];   // the compass opens to one radius
const T_CIRCLE = [0.9, 1.7];     // and swings the first circle
const T_GRID = [1.5, 2.7];       // the grid is struck, outward
const T_INK = [2.2, 3.3];        // the pattern lines are inked, outward
const T_TILES = 3.0;             // the first piece lands
const TILE_SPAN = 2.3;           // last piece starts this long after the first
const TILE_FALL = 0.5;           // how long one piece takes to land
const P_EXP = 0.42;              // Rosette's schedule: start = (i / N) ^ 0.42
export const T_END = T_TILES + TILE_SPAN + TILE_FALL + 0.1;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, [a, b]) => clamp((t - a) / (b - a));
const ease = (x) => 1 - Math.pow(1 - x, 4);
const smooth = (x) => x * x * (3 - 2 * x);

// A small repeatable random number, so a piece keeps its glaze shade.
function rand(n) {
  let x = (n * 2654435761) >>> 0;
  x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13;
  return (x >>> 0) / 4294967296;
}

// One glaze, a little lighter or darker from piece to piece, as fired tile is.
function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const f = 1 + amount;
  const ch = (v) => Math.round(clamp(v * f + (amount > 0 ? 255 * amount * 0.25 : 0), 0, 255));
  return `rgb(${ch(n >> 16)}, ${ch((n >> 8) & 255)}, ${ch(n & 255)})`;
}

export function mountHero(section, { still = false } = {}) {
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  // The pieces are drawn on their own sheet first, so the whole laid floor can
  // be given one light across it and one shadow under it.
  const sheet = document.createElement('canvas');
  const sctx = sheet.getContext('2d');
  let dpr = 1;
  const textBlock = section.querySelector('[data-reserve]');
  const readout = section.querySelector('[data-hero-count]');

  let w = 0, h = 0, P = 60, origin = [0, 0], field = null, reserve = null;
  let radii = { tile: 0, ink: 0, grid: 0 };
  let point = [0, 0];
  let tiles = [], gridSegs = [], inkSegs = [];
  let hover = null;
  let t = still ? T_END : 0, dir = 0, speed = 1, pending = null, raf = 0, last = 0;

  const inReserve = (p) => reserve && p[0] > reserve.x0 && p[0] < reserve.x1 && p[1] > reserve.y0 && p[1] < reserve.y1;

  function layout() {
    const box = section.getBoundingClientRect();
    w = Math.round(box.width); h = Math.round(box.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const wide = w >= 900;
    P = wide ? clamp(w / 24, 52, 68) : clamp(w / 9, 40, 48);
    const home = wide ? [w * 0.7, h * 0.47] : [w * 0.5, h * 0.25];
    const reach = wide ? Math.min(w * 0.21, h * 0.37) : Math.min(w * 0.42, h * 0.18);
    radii = { tile: reach, ink: reach + P * 2.1, grid: reach + P * 5 };
    // the sheet only needs to hold the laid disc
    const side = Math.ceil((reach + P * 2) * 2 * dpr);
    sheet.width = side; sheet.height = side;
    const moved = !field || Math.abs(origin[0] - home[0]) > 1 || Math.abs(origin[1] - home[1]) > 1;
    origin = home;
    field = field488(P, origin, { x0: 0, y0: 0, x1: w, y1: h });

    // The name and tagline keep a clear panel. Its edges are pushed out to the
    // nearest mirror lines of the pattern (every half period from an octagon centre).
    if (textBlock) {
      const r = textBlock.getBoundingClientRect();
      const half = P / 2, pad = P * 0.3;
      const down = (v, o) => o + Math.floor((v - o) / half) * half;
      const up = (v, o) => o + Math.ceil((v - o) / half) * half;
      reserve = {
        x0: down(r.left - box.left - pad, origin[0]), x1: up(r.right - box.left + pad, origin[0]),
        y0: down(r.top - box.top - pad, origin[1]), y1: up(r.bottom - box.top + pad, origin[1]),
      };
    }
    if (moved) point = origin.slice();
    else point = nearestCentre(point);
    choose(point);
  }

  const nearestCentre = (p) => [
    origin[0] + Math.round((p[0] - origin[0]) / P) * P,
    origin[1] + Math.round((p[1] - origin[1]) / P) * P,
  ];

  // Work out what is laid, inked and struck around a point.
  function choose(p) {
    point = p;
    const dist = (q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ci = Math.round((p[0] - origin[0]) / P), cj = Math.round((p[1] - origin[1]) / P);

    tiles = [];
    for (const f of field.faces) {
      const d = dist(f.c);
      if (d > radii.tile || f.poly.some(inReserve)) continue;
      let key = 'W';
      if (f.kind === 'star4') key = 'O';
      else if (f.kind === 'star8') key = d < 1 ? 'A' : (f.i - ci + f.j - cj) % 2 === 0 ? 'B' : 'T';
      const r = rand(Math.round(f.c[0] * 13 + f.c[1] * 7919));
      const range = key === 'W' ? 0.045 : 0.09;
      tiles.push({ poly: f.poly, c: f.c, d, a: Math.atan2(f.c[1] - p[1], f.c[0] - p[0]), fill: shade(GLAZE[key], (r - 0.5) * 2 * range) });
    }
    // Ring by ring, and round each ring.
    tiles.sort((u, v) => (Math.abs(u.d - v.d) > 0.5 ? u.d - v.d : u.a - v.a));
    const n = tiles.length;
    tiles.forEach((tile, i) => { tile.start = T_TILES + TILE_SPAN * Math.pow(i / Math.max(1, n - 1), P_EXP); });

    const pick = (segs, reachTo, fadeFrom) => {
      const buckets = [[], [], [], [], [], []];
      for (const s of segs) {
        const m = [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2];
        const d = dist(m);
        if (d > reachTo || inReserve(s[0]) || inReserve(s[1])) continue;
        const alpha = 1 - smooth(clamp((d - fadeFrom) / (reachTo - fadeFrom)));
        const b = Math.min(5, Math.floor(alpha * 6));
        if (alpha > 0.02) buckets[b].push([s[0][0], s[0][1], s[1][0], s[1][1], d]);
      }
      return buckets;
    };
    gridSegs = pick(field.grid, radii.grid, radii.ink);
    inkSegs = pick(field.ink, radii.ink, radii.tile - P * 0.4);
  }

  function strokeBuckets(buckets, front, rgb, strength, width) {
    ctx.lineWidth = width;
    for (let b = 0; b < buckets.length; b++) {
      const list = buckets[b];
      if (!list.length) continue;
      ctx.beginPath();
      let any = false;
      for (const s of list) {
        if (s[4] > front) continue;
        ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); any = true;
      }
      if (!any) continue;
      ctx.strokeStyle = `rgba(${rgb}, ${(((b + 0.5) / 6) * strength).toFixed(3)})`;
      ctx.stroke();
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const [px, py] = point;

    // The grid, struck outward from the point.
    const g = ease(seg(t, T_GRID));
    if (g > 0) strokeBuckets(gridSegs, g * radii.grid, MADDER, 0.62, 1);

    // Hankin's lines, inked outward.
    const k = ease(seg(t, T_INK));
    if (k > 0) strokeBuckets(inkSegs, k * radii.ink, INK, 0.8, 1.1);

    // The compass: one radius, one circle. The first octagon is drawn inside it.
    const R = field.Roct;
    const rad = ease(seg(t, T_RADIUS)), circ = ease(seg(t, T_CIRCLE));
    if (rad > 0) {
      ctx.strokeStyle = `rgba(${MADDER}, 0.85)`; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(px, py);
      const a = -Math.PI / 8 + circ * TAU;
      ctx.lineTo(px + Math.cos(a) * R * rad, py + Math.sin(a) * R * rad); ctx.stroke();
      if (circ > 0) { ctx.beginPath(); ctx.arc(px, py, R, -Math.PI / 8, a); ctx.stroke(); }
    }

    // The pieces. Each drops, casts a short shadow, and is ringed by its dark band.
    const band = Math.max(1.4, P * 0.05);
    let landed = 0;
    const half = sheet.width / dpr / 2;
    const tctx = sctx;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, sheet.width, sheet.height);
    tctx.setTransform(dpr, 0, 0, dpr, (half - px) * dpr, (half - py) * dpr);
    tctx.lineJoin = 'round';
    for (const tile of tiles) {
      const u = (t - tile.start) / TILE_FALL;
      if (u <= 0) continue;
      const e = ease(clamp(u));
      const lift = 1 - e;
      if (u >= 1) landed++;
      const poly = tile.poly, cx = tile.c[0], cy = tile.c[1];
      const s = 1 + lift * 0.22, dy = -lift * P * 0.3;
      if (lift > 0.01) {
        tctx.fillStyle = `rgba(${INK}, ${(0.16 * e).toFixed(3)})`;
        tctx.beginPath();
        for (let i = 0; i < poly.length; i++) {
          const x = poly[i][0] + lift * P * 0.12, y = poly[i][1] + lift * P * 0.16;
          i ? tctx.lineTo(x, y) : tctx.moveTo(x, y);
        }
        tctx.closePath(); tctx.fill();
      }
      tctx.globalAlpha = clamp(u * 4);
      tctx.beginPath();
      for (let i = 0; i < poly.length; i++) {
        const x = cx + (poly[i][0] - cx) * s, y = cy + (poly[i][1] - cy) * s + dy;
        i ? tctx.lineTo(x, y) : tctx.moveTo(x, y);
      }
      tctx.closePath();
      tctx.fillStyle = tile.fill; tctx.fill();
      tctx.strokeStyle = GLAZE.K; tctx.lineWidth = band; tctx.stroke();
      tctx.globalAlpha = 1;
    }

    if (tiles.length) {
      // One light across the glaze, from the upper left.
      tctx.globalCompositeOperation = 'source-atop';
      const light = tctx.createLinearGradient(px - radii.tile, py - radii.tile, px + radii.tile, py + radii.tile);
      light.addColorStop(0, 'rgba(255, 252, 240, 0.2)');
      light.addColorStop(0.5, 'rgba(255, 252, 240, 0)');
      light.addColorStop(1, 'rgba(20, 14, 10, 0.2)');
      tctx.fillStyle = light;
      tctx.fillRect(px - half, py - half, half * 2, half * 2);
      tctx.globalCompositeOperation = 'source-over';
      // And the floor's own thickness: a short shadow on the plaster.
      ctx.save();
      ctx.shadowColor = 'rgba(31, 26, 25, 0.3)'; ctx.shadowBlur = 10 * dpr; ctx.shadowOffsetX = 2 * dpr; ctx.shadowOffsetY = 4 * dpr;
      ctx.drawImage(sheet, px - half, py - half, half * 2, half * 2);
      ctx.restore();
    }

    // The point itself, last, so it is never covered.
    const pt = ease(seg(t, T_POINT));
    if (pt > 0) {
      ctx.fillStyle = BRASS;
      ctx.beginPath(); ctx.arc(px, py, 4.5 * pt, 0, TAU); ctx.fill();
      ctx.strokeStyle = GLAZE.K; ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.arc(px, py, 4.5 * pt + 3, 0, TAU); ctx.stroke();
    }

    // Where the compass would go next: the star centre nearest the pointer.
    if (hover && !dir && t >= T_END) {
      const [hx, hy] = hover;
      if (Math.hypot(hx - px, hy - py) > 1 && !inReserve(hover)) {
        ctx.strokeStyle = `rgba(${MADDER}, 0.9)`; ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(hx, hy); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(hx, hy, field.Roct, 0, TAU); ctx.stroke();
        ctx.fillStyle = BRASS; ctx.beginPath(); ctx.arc(hx, hy, 3, 0, TAU); ctx.fill();
      }
    }

    if (readout) readout.textContent = `${landed} of ${tiles.length} pieces`;
  }

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    t += dir * speed * dt;
    if (dir > 0 && t >= T_END) { t = T_END; dir = 0; }
    if (dir < 0 && t <= 0) {
      t = 0;
      if (pending) { choose(pending); pending = null; dir = 1; speed = 1.8; } else dir = 0;
    }
    draw();
    if (dir) raf = requestAnimationFrame(frame);
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  /** Lift the floor and lay it again from the octagon centre nearest to p. */
  function relay(p) {
    const target = nearestCentre(p);
    if (Math.hypot(target[0] - point[0], target[1] - point[1]) < 1 && t >= T_END) return;
    if (still) { choose(target); t = T_END; draw(); return; }
    hover = null; pending = target; dir = -1; speed = Math.max(6, t / 0.5); run();
  }

  // Show where a click would put the point (mouse only: a finger hides it anyway).
  section.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    const box = section.getBoundingClientRect();
    const over = event.target.closest('a, button') ? null : nearestCentre([event.clientX - box.left, event.clientY - box.top]);
    if ((over && hover && over[0] === hover[0] && over[1] === hover[1]) || (!over && !hover)) return;
    hover = over;
    if (!dir) draw();
  });
  section.addEventListener('pointerleave', () => { if (hover) { hover = null; if (!dir) draw(); } });

  section.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) return;
    const box = section.getBoundingClientRect();
    relay([event.clientX - box.left, event.clientY - box.top]);
  });

  // The same thing for the keyboard: a button that walks the point round a few places.
  const spots = [[0.7, 0.47], [0.86, 0.28], [0.55, 0.72], [0.82, 0.74], [0.6, 0.3]];
  const narrow = [[0.5, 0.25], [0.75, 0.16], [0.26, 0.2], [0.6, 0.34]];
  let spot = 0;
  section.querySelector('[data-hero-relay]')?.addEventListener('click', () => {
    const list = w >= 900 ? spots : narrow;
    spot = (spot + 1) % list.length;
    relay([list[spot][0] * w, list[spot][1] * h]);
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const box = section.getBoundingClientRect();
      if (Math.round(box.width) === w && Math.abs(Math.round(box.height) - h) < 120) return; // a phone's address bar sliding
      layout(); draw();
    }, 150);
  });

  layout();
  draw();
  document.fonts?.ready.then(() => { layout(); draw(); });
  if (!still) { dir = 1; speed = 1; run(); }

  return {
    relay,
    /** For checks: jump to a time and draw it. */
    seek(time) { dir = 0; t = clamp(time, 0, T_END); draw(); },
    get point() { return point; },
    get count() { return tiles.length; },
  };
}

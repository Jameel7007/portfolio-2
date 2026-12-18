// Writes data/rosette-panel.json: the real cut pieces of the smallest Rosette
// panel (size 7, Moorish medallion), straight from the zellige engine in
// ~/Code/zellige-configurator. Coordinates are rounded to 1/100 of a pattern
// unit to keep the file small. Pieces are stored in laying order.
//   node tools/export-rosette.mjs
import { writeFileSync } from 'fs';
import { homedir } from 'os';
const engine = await import(`${homedir()}/Code/zellige-configurator/packages/engine/src/index.js`);
const panel = engine.buildPanel({ size: 7 });
const keys = ['W', 'K', 'B', 'T', 'G', 'O', 'R', 'A'];
const pieces = [...panel.pieces].sort((a, b) => a.seq - b.seq);
const stages = [...new Set(pieces.map((p) => p.stage))];
const q = (v) => Math.round(v * 100);
const out = {
  source: 'Rosette in Tesserae / zellige-configurator engine, buildPanel({ size: 7 })',
  side: panel.panel.side,
  keys,
  names: engine.GLAZE_NAMES,
  palette: engine.PAL,
  count: pieces.length,
  byKey: panel.stats.byKey,
  stages,
  // the setter's red underdrawing: circle radii and polylines, hundredths of a unit
  sinopia: {
    circles: panel.sinopia.circles.map((c) => [q(c.r), c.alpha > 0.5 ? 1 : 0]),
    lines: panel.sinopia.polylines.flatMap((group) => group.paths.map((path) => path.flatMap(([x, y]) => [q(x), q(y)]))),
    rects: panel.sinopia.rects.map((r) => [q(r.min[0]), q(r.min[1]), q(r.max[0]), q(r.max[1])]),
  },
  // each piece: [glaze index, stage index, x0, y0, x1, y1, ...] in hundredths of a unit
  pieces: pieces.map((p) => [keys.indexOf(p.key), stages.indexOf(p.stage), ...p.poly.flatMap(([x, y]) => [Math.round(x * 100), Math.round(y * 100)])]),
};
writeFileSync(new URL('../data/rosette-panel.json', import.meta.url), JSON.stringify(out));
console.log(out.count, 'pieces', out.byKey, out.palette);

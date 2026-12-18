# Study: the public work of jameel7007

Written 2026-12-18, before any design. Sources: every public repository's README, topics and language
breakdown (GitHub API), the code in the local checkouts, and each live site opened in headless Chrome on
the real GPU. Screenshots are in `captures/study/` (`<name>-1.jpg` is the first view; `-2` and `-3` are
35% and 70% down the scroll where the page scrolls). `tools/capture-study.mjs` remakes them.

Limits of this study, stated up front:

- The captures show each interactive piece **as it opens**. Rosette, Endless Rose, Misbaḥa and Mashrabiya
  Light only reach their best frame after input (Finish, 33 counts, a pass, moving the sun). For those I
  relied on the repositories' own README images and the profile `gallery/` tiles. Finished-state captures
  for the chapters still have to be made during the build.
- `masters-of-design-geometry-study` has no local checkout; I read its README and live site, not its code.
- `from-the-point-site` holds only the built files. The geometry was read from the authoring source in
  `~/Code/from-the-point`, which is not public.

---

## 1. The repositories

Thirteen public repositories, none forked. Stars: From the Point has 1, the rest 0, so "sorted by stars"
will in practice fall through to the tie-breakers (live site first, then most recently pushed).

### From the Point · `from-the-point-site` · ★1
- **What it is.** One continuous scroll drawing: point, circle, vesica, sixfold seed, the three
  tessellations, eightfold khātam, tenfold rosette, twelvefold pattern, and back to the point.
- **Distinctive.** Every figure comes from one shared radius by compass-and-straightedge steps. Scroll
  position is the drawing; scrolling back unwinds it. It is the plainest statement of the method all the
  other pieces use.
- **Colour.** Night field `#0b101d`, cream line `#efe6d0`, gold `#c8a24a` (warming to `#d9be7f` when a
  line is inked). Fill opacity only 4.5%.
- **Type.** System Iowan Old Style / Palatino; no web fonts.
- **Motion.** One pinned GSAP timeline with `scrub: true`, ease none; one unit is 1vh; about 1,580vh.
  Circles are swept with `stroke-dashoffset`. An "ink beat" doubles the stroke and warms it. Reduced
  motion builds each finished figure as a still.
- **Reusable geometry** (`~/Code/from-the-point/src/geometry/`, about 800 lines, no dependencies):
  `circleCircleIntersection`, `circleLineIntersection`, `arcBetween`, `hankinMotif(polygon, theta)`,
  `starPolygonChords`, `rosette(k, n, rot)` (A. J. Lee's construction for any n), `starCrossTiling`,
  `tiling312`, `triangleGrid/squareGrid/hexGrid`. `geometry.test.ts` checks them (vesica nodes at
  ±√3/2·R, congruent petals, lines straight across shared edges).

### Rosette in Tesserae · `rosette`
- **What it is.** A Moroccan zellige panel laid in the browser, 10,209 cut pieces, from the centre star
  out, with frame-exact MP4 export.
- **Distinctive.** Real polygons: Hankin's polygons-in-contact on a 4.8.8 tiling at 67.5°, a 16-fold
  medallion, strapwork that weaves over and under, pieces cut along the pattern's own lines. Tests prove
  the pieces cover the panel with no gaps and no overlaps. One uniform per frame drives every piece.
- **Colour.** The eight glazes (`src/pattern/palette.js`): cream `#e4d9c2`, manganese black `#1f1a19`,
  lapis `#1a3473`, turquoise `#1b716e`, green `#29583f`, ochre `#a8721f`, terracotta `#8e3f2b`, gold
  `#d3a64e`. Mortar bed with a red underdrawing. Per-piece glaze variation and 2% "kiln" pieces.
- **Type.** Marcellus (display), Spline Sans Mono (interface).
- **Motion.** Piece *i* starts at `0.9 + 46·(i/N)^0.42` seconds and lands 0.55 s later: slow at the
  centre, faster outward. Reduced motion shows the finished panel.
- **Reusable geometry** (plain JS, no three.js): `src/pattern/geom.js`, `hankin.js`
  (`buildField`, `tiling488`), `graph.js` (lines to planar faces), `strap.js` (interlace),
  `rosette16/lee.js`. `tests/hankin.test.mjs` asserts edge = P/(1+√2), 67.5° contacts, {8/3} stars,
  D4 symmetry.

### Zellige Configurator · `zellige-configurator`
- **What it is.** Rosette's engine turned into a product: choose medallion, size (4,865 to 26,604
  pieces) and glazes; see it on a wall or floor under a movable sun; get a bill of materials, a spec
  sheet and a real-size cut plan (SVG and DXF).
- **Distinctive.** The whole design lives in the address. Re-glazing repaints without re-cutting. The
  README lists its own known limits.
- **Colour.** Paper `#ece7de`, ink `#221d19`, lapis `#1a3473` as the single accent.
- **Type.** System serif headings, system sans body, system mono for numbers.
- **Motion.** Draws only when something changes.
- **Reusable.** `packages/engine` (same modules as Rosette), `bom.js` for tallies.

### Muqarnas · `muqarnas`
- **What it is.** A thirteenth-century muqarnas vault raised from the Takht-i Sulaymān gypsum plate:
  632 elements, exact ℚ(√2) arithmetic, four valid readings found by a solver, two of them staged.
- **Distinctive.** The most scholarly piece. Nothing is traced. Equality tests, not tolerances. It
  reports a finding of its own (a misfit of 5 − 3.5√2 modules, about 1.8 mm) and says clearly that the
  vault is a reconstruction, not a record.
- **Colour.** Near-black `#14120e`, ink `#e8e2d5`, a pale brass accent `#b7a97f`. Plaster, glaze and gilt
  in the render.
- **Type.** Cormorant Garamond, Georgia.
- **Motion.** GSAP ScrollTrigger, `scrub: 0.5`; nine scenes plus a free-look coda.
- **Reusable.** The element alphabet (`packages/plan/src/elements.ts`): square, rhombus, half-square,
  half-rhombus, jug, large biped, almond, small biped. A plan is stored as element kind + isometry.
  The digitised plate lines are published as `docs/data/takht-plate-segments.json` in exact
  `a + b·(√2/2)` coordinates.

### Order in Space · `order-in-space`
- **What it is.** Nine scroll chapters after Critchlow: a point becomes a sphere, spheres touch and
  build the regular solids, one moving point makes all eighteen named solids, and it returns to the
  point. Plus a shape lab.
- **Distinctive.** The best-engineered repository: a pure geometry kernel with no renderer, enforced
  package boundaries, fixture and property tests, CI. "Nothing is stored as a list of corners." The
  last frame equals the first.
- **Colour.** Paper `#eeece5`, ink `#292825`, a rust accent `#9a4e32`.
- **Type.** A serif display with Inter.
- **Motion.** Each chapter is a pure function from progress to a frame. A real reduced-motion mode.
- **Reusable.** 3D only (`wythoff`, `platonic`, `closestPacking`). The idea transfers to 2D: one point
  reflected in the three mirrors of a triangle gives the uniform tilings, including 4.8.8.

### Endless Rose · `endless-rose`
- **What it is.** An endless hypostyle prayer hall for dhikr. One count is one bay; at 33 you stand
  under a dome where a zellige rose was laid while you walked. Lit by the real sun for your location.
- **Distinctive.** Prayer times computed in plain maths and checked against adhan-js. A critically
  damped spring turns counts into a walk. Six colourways for the roses.
- **Colour.** Cream `#f7f1e6`, ink `#2b2521`, gold `#a87a26`; red-brick and cream voussoirs; the six rose
  colourways (Fez, Alhambra, Isfahan, Córdoba, Night, Marrakech).
- **Type.** Cormorant Garamond, DM Mono.
- **Motion.** `spring(x, v, target, omega, dt)`; `cubic-bezier(.22,1,.36,1)`. Reduced motion cuts bay to
  bay.
- **Reusable.** No 2D geometry of its own; the roses are baked from Rosette.

### Mashrabiya Light · `mashrabiya-light`
- **What it is.** A room facing a carved screen; sunlight and a few panes of coloured glass lay stars
  on the floor from dawn to blue hour. One HTML file.
- **Distinctive.** Four lattices by Hankin's method. The light is a projection of a mask drawn once to
  a canvas, read at two depths for the screen's thickness.
- **Colour.** Plaster `#e7dccb`, cedar `#5c4330`, sun `#f2c27a`; jewel glass (lapis, emerald, ruby,
  amber, turquoise).
- **Type.** Marcellus, Jost, Reem Kufi.
- **Motion.** The sun follows the pointer; a keyframed day.
- **Reusable geometry** (lines 137 to 355 of `index.html`, plain JS, no dependencies): `hankin(poly,
  theta)`, `pattern8()` (4.8.8 at 67.5°), `pattern6()` (hexagons at 60°), `pattern12()` (4.6.12 at 60°),
  `patternTurned()`.

### Misbaḥa · `misbaha`
- **What it is.** Ninety-nine amber beads on a walnut rod, counted with Space or a tap; hand-written
  position-based physics.
- **Distinctive.** A colour system defined in OKLCH with rules that are checked on the rendered pixels,
  with written waivers where a rule is broken on purpose.
- **Colour.** Night `#0f1217`, ink `#efe7d6`, amber `#e2a54b`; rug in madder, indigo, weld and walnut;
  wall in cobalt and turquoise.
- **Type.** Amiri, Instrument Sans.
- **Reusable.** `src/textures.js`: a compact `hankin()`, an interlaced 4.8.8 field, the Kashan
  star-and-cross.

### Masters of the Design · `masters-of-design-geometry-study`
- **What it is.** A generated Enneagram (nine points, the 9-3-6 triangle, the 1-4-2-8-5-7 line) that
  changes through eleven Naqshbandi principles.
- **Distinctive.** Separates what is sourced from what is interpretation, in the README and on the site.
- **Colour and type.** Near-black `#0c0c0b`, warm ink, gold line; a serif display with Inter.

### Al-Fātiḥah v2 · `fatihah-v2` (in progress, R3 of R6)
- **What it is.** The sūrah written on parchment with a reed pen, verse by verse, then raised into gold.
- **Distinctive.** "Scrolling chooses the moment; time plays it." Every build checks the Arabic letter
  for letter against the pinned source.
- **For this site.** Qurʾānic text. It appears only as its own capture and link, never as material for
  the design. It is unfinished, so it belongs in the full list rather than the selected chapters.

### Lesson Error Tracker · `error-tracker`
- **What it is.** A local-first app for tutors: log errors, see which recur (persistent, improving,
  new), optional sync between devices.
- **Distinctive.** Pure domain logic with the tests there; a design note for each decision, including
  the one a test caught. No pattern work at all, and the same habits.

### muhammadjameel.com · `muhammadjameel`
- An Astro author site under the other name. EB Garamond, green `#2e5a34`. Not portfolio material for
  a site under "Thomas Mooney"; it stays in the full list because the list is the API's, unedited.

### `linux-security-notes`
- A learning log (OverTheWire Bandit). No language, no live site. Listed, not featured.

### Not on GitHub: Thomas's Classroom
- thomasclassroom.com is in the profile README but has no public repository, so the API list will not
  include it. It can be named in About, as the README does.

---

## 2. What the projects share

**Colour.** Two grounds recur: a warm plaster or paper between `#e7dccb` and `#eeece5`, and a near-black.
On them, a small set of glazes that barely changes from project to project: lapis `#1a3473`, turquoise
`#1b716e`, manganese black `#1f1a19`, tin-white cream, and a gold between `#a87a26` and `#d3a64e`.
Lapis is the accent in the one product interface (the Configurator).

**Type.** No house typeface. Displays are classical (Marcellus, Cormorant Garamond, Iowan). Interface
text is very often a monospace (Spline Sans Mono, DM Mono, IBM Plex Mono) because the interfaces show
counts, angles and times. Instrument Sans and Jost appear once each.

**Motion.** The same three rules everywhere: the picture is a pure function of progress and runs
backwards exactly; things arrive in the order a maker would make them (centre out, rim up); reduced
motion gets a finished still, not a broken animation.

**Engineering.** Geometry lives in pure modules with no renderer. Correctness is tested with equality
or near-equality (exact cover, exact symmetry, exact arithmetic). READMEs give the reasons and the
known limits.

---

## 3. The thread

Your guess: *pattern grown from a single point.*

**Confirmed, with one correction.** The point is where each piece starts, and four of them end there
too (From the Point, Order in Space, the Enneagram, and each round of Endless Rose). But "grown" is
too soft a word for what the code does, and it leaves out the Error Tracker and the classroom, which
have no pattern in them. What every repository has is the *procedure*: a rule applied step by step,
shown in the order a maker would do it, and then checked.

> **Nothing is drawn; everything is constructed from one point by a rule a craftsman could follow,
> shown step by step, and checked until it is exact.**

Three things follow from the corrected version that the first version would miss:

1. **The order of making is the content.** Tiles go down from the centre; the rose is laid rim to
   crown; the pen writes the verse; the plan comes before the vault.
2. **It runs backwards.** Scrolling back unwinds the drawing. The last frame equals the first.
3. **It is checked.** Gap-free cover, D4 symmetry, ℚ(√2) equality, prayer times against a reference,
   colours measured on the pixels. The proof is part of the work, and the READMEs say what is not
   proven.

---

## 4. The strongest six

| | Project | Why it is in |
| --- | --- | --- |
| 1 | **Muqarnas** | The deepest: exact arithmetic, a solver, an original finding, honest about what is reconstruction. |
| 2 | **Rosette in Tesserae** | The signature image of the whole body of work, and the engine two other projects reuse. |
| 3 | **Zellige Configurator** | The same engine as a product someone would pay for: bill, spec sheet, cut plan. The freelance case. |
| 4 | **Order in Space** | The best engineering: pure kernel, enforced boundaries, property tests, CI. |
| 5 | **From the Point** | The method in its plainest form, and the only starred repository. |
| 6 | **Mashrabiya Light** | Pattern as light instead of surface; a different use of the same Hankin construction. |

**Close seventh: Endless Rose.** It is richer to look at than Mashrabiya Light, but its geometry is
Rosette's, so in a set of six it would be the third chapter about the same engine. Swapping it in for
Mashrabiya Light is a fair choice if you would rather show the hall.

**Left out on purpose.** Al-Fātiḥah v2 (unfinished, and scripture is not chapter decoration),
Misbaḥa and Masters of the Design (good, but each repeats a quality already shown above), the Error
Tracker (it gets its due in About and the full list).

---

## 5. Geometry to carry into the new site

All of it is 2D, has no dependencies, and already has tests in its home repository.

| Need | Source | Note |
| --- | --- | --- |
| Circles, intersections, arcs, vesica, seed | `from-the-point/src/geometry/circle.ts`, `scenes.ts` | Strip the TypeScript types |
| Hankin motif in any polygon | `from-the-point/src/geometry/hankin.ts`, or `mashrabiya-light/index.html:137-355` | The second is already plain JS |
| 4.8.8, hexagon and 4.6.12 lattices | `mashrabiya-light` `pattern8/6/12` | For the light chapter |
| 4.8.8 field as faces with glaze keys | `rosette/src/pattern/hankin.js`, `graph.js`, `geom.js` | For tiles that are real pieces |
| n-fold rosette (Lee) | `from-the-point/src/geometry/rosette.ts` | |
| Muqarnas plate lines | `muqarnas/docs/data/takht-plate-segments.json` | Exact coordinates, published under CC BY 4.0 |
| Laying schedule | `rosette/src/anim/schedule.js` | start = (i/N)^0.42 |

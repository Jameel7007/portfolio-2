# How it works

Plain-language notes on how this site is built, written so you can explain it in an interview.
Each section says what the thing is, how it works, why it was done that way, and where the code is.

## The one-sentence version

It is a static site (HTML, CSS and JavaScript files, nothing to compile) whose pictures are not
pictures: every pattern is geometry worked out in the visitor's browser and drawn with the 2D
canvas or SVG, and every animation is a function of either time or scroll position, so it can run
backwards exactly.

## 1. No build step

**What.** The files in this folder are the site. There is no bundler, no framework and no install.
The JavaScript uses ES modules, which browsers load directly (`<script type="module">`).

**Why.** GitHub Pages can serve the folder as it is; there is nothing that can break between the
code and the site; and anyone can read the source in the browser.

**The cost.** No minifying and no bundling, so the browser fetches several small files. That is
handled by loading most of them late (section 7). Lighthouse still scores the phone load at 98.

## 2. The patterns are constructed, not drawn

A craftsman making this kind of pattern does not draw stars. He draws a grid of plain polygons and
then applies one rule to it. The code does the same.

**The grid.** The hero uses the tiling called 4.8.8: regular octagons with small squares between
them. If the octagons repeat every `P` pixels, each side has length `P ÷ (1 + √2)`. That is not a
chosen number; it is the only length at which regular octagons and squares fit together.

**The rule (Hankin's method, or "polygons in contact").** From the midpoint of every side of every
polygon, send two lines into the polygon, each at the same angle to the side. Where lines from
neighbouring sides meet, stop. Inside each octagon the lines close into an eight-pointed star.
Inside each square they make a four-pointed star. At each corner where polygons meet, the leftover
space is a six-sided piece. The hero uses 67.5°, which makes the star points come out even.

**Where.** `js/geom/plane.js`. `regular()` makes a polygon, `hankin()` applies the rule to one
polygon, `intersect()` finds where two lines cross, and `field488()` builds the whole field and
returns it as three things: the grid lines, the inked pattern lines, and the list of pieces (each
one a polygon with a type and a centre).

**Why it matters.** Because the pieces are real polygons, they can be counted, coloured, laid one
at a time and checked. An image of a pattern can do none of that. This is the same idea as the
Rosette and Zellige Configurator projects, and the Mashrabiya figure uses the same rule on a
different grid (4.6.12, squares, hexagons and twelve-sided polygons, at 60°).

## 3. The hero is a function of time

**What.** There is one number, `t`, the seconds since the opening began. One function, `draw()`,
clears the canvas and draws the whole scene for that `t`: how much of the radius, how much of the
circle, how many grid lines, which pieces have landed and which are still falling.

**How pieces know when to land.** Pieces are sorted by distance from the point. Piece number `i` of
`N` starts at `(i ÷ N)^0.42` of the way through the laying. The power below 1 makes the early
pieces near the centre go down slowly and the outer rings go down faster, which is how Rosette's
own schedule works.

**Why a function of time.** Nothing is stored between frames, so there is nothing to get out of
step. It also gives the signature interaction for free: to move the floor, run `t` backwards to
zero (the floor lifts), change the point, and run `t` forwards again. No second animation was
written for the lifting.

**Where.** `js/hero.js`. `layout()` measures the window and builds the field, `choose()` picks the
pieces around a point and gives them glazes, `draw()` paints one frame, `relay()` moves the point.

**Details worth knowing.**
- The pieces are painted on a second, off-screen canvas first. That lets the whole floor get one
  light gradient across it and one soft shadow under it, instead of a shadow per piece.
- The canvas is sized for the screen's pixel density (capped at 2×), so lines stay sharp on a
  phone without drawing four times too many pixels.
- A click snaps to the nearest star centre, because a floor can only be set out from a point of
  the pattern.
- The area behind the name is kept clear. Its edges are moved onto the pattern's mirror lines, so
  the tiles stop along a line where a real panel could stop.

## 4. The chapter figures are functions of scroll

**What.** Each of the six figures has one `render(p)` function, where `p` runs from 0 (chapter just
arriving) to 1 (chapter finished). Scrolling changes `p`; the figure draws that state.

**How `p` is measured.** On a wide screen each chapter is a tall block (230% of the window height)
with its content pinned in place by `position: sticky`, plain CSS. `p` is how far the window has
travelled through that block. On a phone nothing is pinned; `p` is how far the figure has risen up
the screen.

**Why no scroll library.** The browser keeps doing the scrolling. The page only reads the position
and redraws. So scrolling never feels taken over, the Back button and keyboard work as normal, and
scrolling back undraws the figure exactly, because the same function is called with a smaller `p`.

**Keeping it smooth.** Scroll events can arrive many times per frame. The handler only sets a flag
and asks the browser for one animation frame (`requestAnimationFrame`); the drawing happens once
per frame. Figures that are off screen are not drawn.

**Drawing a line "this much".** For SVG lines the trick is the dash pattern: tell the browser the
path is 1 unit long (`pathLength="1"`), make one dash of length 1, and slide it by `1 − amount`.
(A bug from the first build: combining this with strokes that keep a fixed width on screen makes
the browser measure the dash differently, and lines stopped short. See `docs/review.md`, round 1.)

**Where.** `js/main.js` (`progressOf()` and the scroll handler), `js/figures/*.js`,
`js/figures/svg.js` for the shared helpers.

## 5. The figures use the projects' real data

- **Rosette and Configurator.** `tools/export-rosette.mjs` runs the Zellige Configurator's own
  engine once and saves the smallest panel it makes: 4,865 pieces, each with its glaze, its stage
  and its place in the laying order. The site lays those pieces in that order. The Configurator
  figure repaints the same pieces in other glazes, and the count "pieces cut again: 0" is true
  because only the colour table changes.
- **Muqarnas.** `data/takht-plate-segments.json` is the project's own reading of the scratched
  plate: 674 line segments. Coordinates are stored as whole numbers `a` and `b` meaning
  `a + b × √2 ÷ 2`, because the project keeps its geometry exact instead of rounding. The figure
  draws the quarter that survives and turns it three times to complete the plan.
- **Order in Space.** Three mirrors bound a triangle. A point inside it is reflected in all of
  them, again and again, and each copy is joined to its neighbours. Put the point on a corner and
  you get squares; put it where it is equally far from all three mirrors and you get the regular
  4.8.8 tiling, the one under the hero. This is the Wythoff construction the project uses for
  solids, done flat.
- **Mashrabiya.** The lattice is drawn once as a mask (where light gets through). The floor patch
  is that same mask, stretched and slid sideways by the sun's height and direction. Lower sun,
  longer patch.

## 6. The GitHub list

**What.** "All projects" and "Skills" are not typed in. The page asks GitHub's public API for the
account's repositories and builds both from the answer.

**The failure cases**, which interviewers like to ask about:

| What happens | What the visitor sees |
| --- | --- |
| Works | The live list, and a line saying it was loaded just now |
| Asked recently | The copy kept in the browser for 15 minutes, to avoid asking again |
| GitHub limits requests (60 an hour per network without signing in) | A message saying so and for how long, plus the list saved with the site, with its date |
| No connection | The same, with a Try again button |
| Nothing saved either | A plain message and a link to the GitHub profile |
| JavaScript off | A sentence and a link to GitHub |

**Where.** `js/github.js` does the loading and returns a result that says which of these happened;
`js/main.js` turns that into words and rows. `data/repos-snapshot.json` is the saved list;
`node tools/update-snapshot.mjs` refreshes it. Both files came from the first portfolio.

**Safety.** Repository names and descriptions come from the network, so they are put on the page as
text (`textContent`), never as HTML. A description containing a `<script>` tag would just be shown
as those characters.

## 7. Loading late

- The six figure files are not loaded with the page. An `IntersectionObserver` watches each chapter
  and imports its figure (`import('./figures/…')`) when the chapter is within about a screen of
  view. A visitor who reads only the top downloads none of them.
- The Rosette panel data (about 100 KB compressed) loads with the Rosette figure, once, and is
  shared with the Configurator figure.
- GitHub is asked only when the list is getting close.
- Screenshots use `loading="lazy"` and two sizes (`srcset`), so a phone gets the 800-pixel file.
- Fonts are in the folder, not fetched from a font service; the heading font is preloaded so the
  name appears in the right face straight away.

Effect: on Lighthouse's simulated slow phone, the largest element paints at about 2.1 seconds and
performance scores 98. Before GitHub was made to wait, it was 3.4 seconds and 89.

## 8. The still version

**What.** Some visitors should not get motion: people who have asked their system to reduce it, and
devices too weak to do it well. They get the finished page: floor laid, every figure complete,
nothing pinned.

**How.** A few lines of script in the page's `<head>`, before anything is drawn, put one of two
classes on the page: `still` or `moving`. It chooses `still` if the system setting
`prefers-reduced-motion` is on, or if the device reports 2 GB of memory or less, or two processor
cores or fewer. The CSS and the JavaScript both read that class. Because it is decided before the
first paint, nothing flashes or jumps.

**And with no JavaScript at all** neither class is set, and the CSS uses that to remove the empty
figure frames, leaving text, screenshots and links.

## 9. Accessibility

- Real structure: one `h1`, sections with headings, a `nav`, a table for the project list, links
  that are links and buttons that are buttons.
- Every figure has a sentence describing it for screen readers (`role="img"` and a label), and a
  visible note beneath it that says what stage it is at.
- Everything works from the keyboard. The first Tab stop is "Skip to the work". The hero's click
  interaction has a real button, "Move the point", so it is not mouse-only.
- Colours were chosen by measured contrast: text 13.7 to 1 against the background, secondary text
  6.0, links 9.4. The brass used for the point is only 3.0 to 1, so it is never used for text.
- The custom cursor appears only on devices with a mouse, and only after the mouse first moves.

## 10. Design decisions, briefly

- **Material.** White plaster, black ink, madder-red construction lines, one brass point. Glaze
  colours appear only inside figures. Interface colour is black, grey and lapis blue.
- **Type.** Two families: Instrument Sans (narrowed for headings) and Spline Sans Mono for
  measurements and labels. Sizes step by √2, the same ratio that runs through the octagon
  geometry.
- **Motion.** One opening sequence. After that things move only when the visitor scrolls, hovers
  or clicks. Nothing loops.
- **What is left out on purpose.** No Qur'anic text or calligraphy is used anywhere in the design;
  that project appears as a row in the list with its link. No invented ornament: if a pattern is on
  the page, it is a construction with a name.

## Questions you might be asked

**Why canvas for some figures and SVG for others?**
SVG for line figures with tens or hundreds of elements, because the browser keeps them sharp at any
size and each line can be revealed with CSS-like attributes. Canvas for the tiled floors, because
thousands of filled polygons redrawn every frame is too much for SVG but easy for a canvas.

**How do you keep 4,865 pieces fast?**
Each piece is turned into a `Path2D` once. Laid pieces are painted onto an off-screen canvas that
is kept, and each frame only adds the pieces newly laid since the last frame (or starts over if
the visitor scrolled backwards). The visible canvas just copies that layer.

**How would you test this?**
The geometry functions are pure (same input, same output, no page needed), so they can be unit
tested: an octagon's star has 16 corners; the pieces around a point never overlap. For the page,
`tools/shots.mjs` screenshots every section at two sizes, and `tools/check.mjs` measures frame
times and walks the error states and the keyboard order. There are no unit tests in this folder
yet; that would be the next thing to add.

**What would you do differently?**
Give each chapter its own layout as well as its own figure; add unit tests for `plane.js`; and
test on real phones and in Safari and Firefox before calling it finished.

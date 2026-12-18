# Concept

Written 2026-12-18 from `docs/study.md`. Nothing is built yet. This waits for a yes.

## Three directions

**A. The setting-out.** The page is a zellige setter's working floor: a point is marked on plaster, a
compass swings, the grid is struck in red, the lines are inked, and the tiles go down from that point.
Each project is a step in the same job, and the page ends back at the point.

**B. The screen.** The whole site is read through a mashrabiya: the pattern is only ever shadow, and
one day's light crosses the page as you scroll, dawn at the top and blue hour at the contact line.
Beautiful, but it makes one small project the voice for all of them, and text sitting in moving light
fights AA contrast.

**C. The plate.** The site as the Takht-i Sulaymān plate: one incised plan, each project an element
of a tiling, read like a scholar's catalogue. Exact and strange, but it is cold, it shows a plan and
never the making, and it would suit any archive.

**Chosen: A.** It is the only one built from the thing all the repositories share: the order of making.

---

## The brief

### The idea in a sentence
**The page is set out the way the work is: one point, one radius, a struck grid, a real pattern laid
tile by tile, and at the end it is taken back to the point.**

### The name-swap test
Why this fails for anyone else. Each item is a fact from the repositories, not a style:

- The hero field is the one Rosette lays: Hankin's method on a 4.8.8 tiling at a contact angle of
  67.5°, edge = P/(1+√2), giving true {8/3} stars. The glazes are Rosette's own hex values.
- Tiles fall on Rosette's schedule, start = (i/N)^0.42: slow at the centre, quicker outward.
- The page is measured in ℚ(√2), the number field Muqarnas computes in. Type sizes and spaces step
  by √2, and columns are whole modules of the same 4.8.8 lattice the hero draws.
- It runs backwards exactly and the last frame equals the first, the rule of From the Point and
  Order in Space.
- Beside each figure a small line states what was checked ("edge = P/(1+√2)", "632 elements",
  "10,209 pieces, no gaps"), the way the READMEs do.

### The signature moment
**You choose the point.** The hero opens as bare plaster with one brass point and the name. The
compass swings a circle from it, the 4.8.8 grid is struck around it in madder red, the 67.5° lines
are inked, and glazed tiles land ring by ring outward until a round floor is laid about the point.
Past the floor the inked lines and then the grid thin out to bare plaster, so all three stages of
the work stay visible at once. The name and tagline keep a clear rectangle whose edges sit on
mirror lines of the pattern, as the Configurator requires of every panel. About six seconds, once.

*As built:* the floor is a disc about the point, not the whole screen. A full-screen floor fought
the name for attention and hid the underdrawing, which is the part that says how it was made.

Then the cursor is the compass point. **Click or tap anywhere and the floor lifts and is relaid from
there.** The still frame is the share image; the relaying is the thing people will record.

### Colour
All from the work. One ground, one ink, one accent for links, glazes only inside figures.

| Name | Hex | Role |
| --- | --- | --- |
| Gypsum | `#E7E5DF` | The ground everywhere: grey plaster, not cream. Fine mortar grain drawn in canvas |
| Gypsum shade | `#D6D2C9` | Rules, panel edges, the plate behind a capture |
| Manganese | `#1F1A19` | Text and inked lines (Rosette glaze K). 13.7:1 on Gypsum |
| Slate | `#5A534B` | Secondary text. 6.0:1 on Gypsum |
| Lapis | `#1A3473` | Links, focus ring, the one interface accent (Rosette glaze B; the Configurator's accent). 9.4:1 |
| Madder | `#7B2B2F` | Construction lines only: the setter's underdrawing (Endless Rose, Misbaḥa's rug) |
| Brass | `#A87A26` | The point, the compass, never text: 3.0:1, enough for graphics only (Endless Rose’s gold) |
| Turquoise | `#1B716E` | Glaze, in figures only |
| Tin white | `#E4D9C2` | Glaze, in figures only |
| Gold glaze | `#D3A64E` | Glaze: the one star the point sits in |
| Ochre glaze | `#A8721F` | Glaze: the four-point stars of the hero field |
| Daylight | `#FFFDF6` | The light patches of the Mashrabiya chapter |

The hero field is glazed in Rosette's own colours: lapis and turquoise eight-point stars in a
chequerboard, ochre four-point stars, tin-white hexagons, black bands, and one gold star at the
point. (The first brief kept ochre, terracotta and green out of the hero; you said on 18 December
2026 that any of them could be used, so ochre is. Terracotta and green appear only in the Rosette
and Configurator figures, where they are the panel's real glazes.)

### Type
Two families, both already used in your projects, both SIL Open Font License, self-hosted.

- **Instrument Sans** (variable weight and width; Misbaḥa). Everything read as language. The name
  and chapter titles are set narrow (width 75) at weight 600; body text at normal width, weight 400.
- **Spline Sans Mono** (Rosette). Everything read as measurement: counts, angles, labels on
  figures, table columns, the tech line of each chapter.

Scale, ratio √2 from 16 px: **11.3 · 16 · 22.6 · 32 · 45.3 · 64 · 90.5 · 128**. The name is 128 on
desktop and 64 on a phone. No serif anywhere.

### Wireframes

```
HERO (100vh)                                  CHAPTER (each about 200vh, figure pinned)
┌───────────────────────────────────────┐     ┌───────────────────────────────────────┐
│▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│     │ │ 02 / 06            10,209 pieces ✓  │
│▓▓▓┌───────────────────────┐▓▓▓▓▓▓▓▓▓▓▓│     │ │                                     │
│▓▓▓│ THOMAS                │▓▓▓▓▓▓▓▓▓▓▓│     │ ●─ ROSETTE IN       ┌───────────────┐ │
│▓▓▓│ MOONEY                │▓▓▓▓▓●▓▓▓▓▓│     │ │  TESSERAE         │               │ │
│▓▓▓│ Scroll-driven 3D, …   │▓▓▓▓▓▓▓▓▓▓▓│     │ │                   │ real capture  │ │
│▓▓▓│ Work · About · Contact│▓▓▓▓▓▓▓▓▓▓▓│     │ │ Two or three      │               │ │
│▓▓▓└───────────────────────┘▓▓▓▓▓▓▓▓▓▓▓│     │ │ plain sentences.  └───────────────┘ │
│▓▓▓▓▓▓▓ real zellige field ▓▓▓▓▓▓▓▓▓▓▓▓│     │ │ JS · Three.js     [ figure built by │
│ click anywhere to relay   θ = 67.5°   │     │ │ Live ↗  Code ↗      the scroll ]    │
└───────────────────────────────────────┘     └─┴─────────────────────────────────────┘
  ▓ tiles   ● the point                         │ the setting-out line, top to bottom

ALL PROJECTS  "Schedule"                      SKILLS  "Bill of materials"
┌───────────────────────────────────────┐     ┌───────────────────────────────────────┐
│ Name            Language   ★   Live   │     │ TypeScript   ▪▪▪▪▪   5 repositories   │
│ from-the-point  HTML       1    ↗     │     │ JavaScript   ▪▪▪▪    4                │
│ …live from the GitHub API…            │     │ Three.js · WebGPU · GLSL · React …    │
└───────────────────────────────────────┘     └───────────────────────────────────────┘
ABOUT: the README text, one column.           CONTACT: the line returns to one point
                                              beside the email. Last frame = first.
```

On a phone: one column, the setting-out line at the left edge, each chapter runs number, title, figure,
words, and the hero floor sits above the name.

### The six chapters and their transitions
Each transition is a small, correct piece of that project's own geometry, driven by scroll.

| | Project | The figure | The transition |
| --- | --- | --- | --- |
| 1 | From the Point | Circle, vesica, sixfold seed from one radius | A line being drawn: arcs swept by the scroll |
| 2 | Rosette in Tesserae | A 16-fold rosette by Lee's construction | Tiles laying, centre out, with a count |
| 3 | Zellige Configurator | The same rosette | Re-glazed without re-cutting; a tally per glaze follows |
| 4 | Muqarnas | The plate's quarter plan, from the published exact segments | Drawn line by line, then turned four times into the full plan |
| 5 | Order in Space | A point inside a triangle of three mirrors | Reflected into a tiling; moving the point changes the tiling |
| 6 | Mashrabiya Light | A twelve-point Hankin lattice | Its openings fall as daylight across the section, lengthening as you scroll |

Each has a real capture (made in the build from the finished state of each piece), two or three
sentences, the stack in mono, and Live and Code links. Endless Rose is the ready swap for chapter 6.

### Motion rules
1. One timed sequence on the whole site: the hero's opening. Everything else moves only when the
   reader scrolls, points or clicks.
2. Scroll-tied figures are a pure function of scroll position. They reverse exactly.
3. Order of making, always: centre out, underdrawing before ink, ink before glaze.
4. Easing is `cubic-bezier(.22, 1, .36, 1)` (Endless Rose, Order in Space). Hover and tap feedback
   lands in 120 ms; nothing bounces.
5. Nothing loops, pulses or drifts to get attention.
6. Reduced motion, a slow device, or no JavaScript: the finished floor and finished figures, drawn
   once. That still version is designed first, and it is the share image.

### Small things
- **Cursor.** A brass compass point: a 6 px dot in a thin ring. Over a link the ring closes to the
  dot; over the hero it carries a faint radius line to the current point. Touch devices get none.
- **Section transitions.** The madder setting-out line runs down the left margin from the hero's
  point and each chapter is struck off it with a tick and a number.
- **404.** Two circles drawn too far apart to cross: "These circles don't meet. There is no page at
  this address." One link home.
- **Favicon.** A point in a circle, SVG.
- **Share image.** The finished hero floor beside the name, 1200 × 630, rendered from the page.

### Technical shape
Static files, no build step. 2D canvas for the tiled floor (a few thousand polygons), SVG for every
line figure, no WebGL. Geometry modules are ported from your repositories with their source noted in
each file. Figures and captures load only as their chapter nears. `js/github.js`, `js/languages.js`
and `data/repos-snapshot.json` come over from `~/Code/portfolio` unchanged in behaviour.

### What the design refuses
- No pattern that is not a real construction. No "Islamic-looking" borders, corners or dividers.
- No Qurʾānic text or calligraphy anywhere in the design. Al-Fātiḥah v2 appears as a row in the
  project list with its link, nothing more.
- No space, stars, neon, orange, cream paper, serif headline, glass cards or icon sets.
- No WebGL, no scroll-jacking, no smooth-scroll library, no loader screen, no dark mode toggle.
- No animation that plays for its own sake after the opening.
- No claims the README does not make. Name, tagline, About and the one email are taken from it as
  written.
- No glaze colour outside figures: interface colour is Manganese, Slate and Lapis only.

### Decisions I made that you may want to change
1. **The six.** Muqarnas, Rosette, Zellige Configurator, Order in Space, From the Point, Mashrabiya
   Light. Endless Rose is the alternate.
2. **Glazes in the hero.** Settled: you allowed ochre, terracotta and green, and the hero uses
   ochre.
3. **Folder name** `~/Code/portfolio-2`. Easy to rename before anything refers to it.

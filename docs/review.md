# Review log

Each round: screenshots of every section at 1440 × 900 and 390 × 844 (`node tools/shots.mjs <round>`),
scored the way an Awwwards jury weights a site (design 40%, usability 30%, creativity 20%, content
10%), then the five weakest things fixed. Scores are my own reading of the screenshots and checks,
not anyone else's verdict. Screenshots are in `captures/review/`.

## Round 1 (first full build)

| Design | Usability | Creativity | Content | Weighted |
| --- | --- | --- | --- | --- |
| 7.6 | 7.4 | 8.2 | 7.8 | **7.7** |

The five weakest things, and what was done:

1. **The first figure was wrong.** One circle and one side of the hexagon stopped short. Cause: a
   dash-based "draw this much of the line" trick combined with non-scaling strokes, which makes the
   browser measure the dash on screen instead of along the path. Fixed in `js/figures/svg.js`; a
   finished line now drops the dash altogether. The Muqarnas lines were also far too thick for the
   same family of reason, and were fixed with it.
2. **Nothing showed where a click would put the point.** Hovering the hero now shows a dashed
   radius from the current point to the nearest star centre and the circle the compass would draw
   there.
3. **The hero's note ran over the grid lines** and was hard to read. It now sits on plain plaster.
4. **About, Skills and Contact were single narrow columns** with an empty right half on a wide
   screen. They are now two columns: the heading stays put on the left while the body reads down
   the right.
5. **On a phone, each figure came before its own chapter title**, so a figure looked like it
   belonged to the chapter above. The order is now number, title, figure, words. Figure notes also
   wrapped badly and were tidied.

## Round 2 (behaviour)

| Design | Usability | Creativity | Content | Weighted |
| --- | --- | --- | --- | --- |
| 8.0 | 8.0 | 8.4 | 7.9 | **8.1** |

Checks run with `node tools/check.mjs`: frame times through the opening and a full scroll down and
back (desktop, and a phone-sized window with the processor slowed four times), the still version,
every GitHub error state, the 404 page and a keyboard walk.

The five weakest things, and what was done:

1. **The 404 page could not be seen locally**, because the preview server did not serve it. The
   server now answers missing addresses with `404.html`, as GitHub Pages does.
2. **Phone type was out of scale.** Lead paragraphs were 22.6 px on a 390 px screen, capture
   captions wrapped onto two lines, and the skills tiles broke into two rows. All three fixed.
3. **Desktop text was small beside a 128 px name.** The root size now grows a little with the
   window (16 px on a phone, about 18 px at 1440), which scales every step of the type scale together.
4. **The Order in Space figure only played.** When it is finished, moving the pointer over it now
   holds the generating point: the tiling follows, and the note shows the distance to each mirror.
5. **The Mashrabiya figure was cramped** and did not say which drawing was which. The screen is
   larger, the floor deeper, and the two views are labelled Elevation and Plan.

## Round 3 (speed, and the edges of the site)

| Design | Usability | Creativity | Content | Weighted |
| --- | --- | --- | --- | --- |
| 8.2 | 8.6 | 8.6 | 8.0 | **8.4** |

Lighthouse (version 12, local server, phone settings with its simulated slow network and
processor), run three times after the fixes below:

| | Performance | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- |
| Phone | 98, 99, 98 | 100 | 100 | 100 |
| Desktop | 100 | 100 | 100 | 100 |

The five weakest things, and what was done:

1. **Phone performance scored 89**, under the 95 target. Two causes. The page asked GitHub for the
   project list the moment it loaded, although the list is far down the page; it now asks only when
   the reader gets near the list or the skills section. And the local preview server sent files
   uncompressed, which GitHub Pages does not do, so the test was measuring the server; the preview
   server now compresses text files as Pages does. A keyboard user's first Tab also asks, so the
   list's links are in place by the time focus reaches them. Largest paint on the simulated phone went from
   3.4 s to about 2.1 s.
2. **With scripts off, each chapter showed an empty frame** where its figure would be, and the hero
   showed a button that did nothing. Without scripts the page now drops the figure frames and the
   hero controls and keeps the words, captures and links. The project list already pointed to GitHub.
3. **The browser could not keep the page for the Back button** because the preview server forbade
   storing it. The server now asks the browser to check for a newer copy instead.
4. **The labels in the Mashrabiya figure were too small to read.** Larger.
5. **The brief in `docs/concept.md` no longer matched the site** (round floor, ochre in the hero).
   Updated, with the reason for each change.

## What the checks show now

`node tools/check.mjs` on the finished build:

- Frame times, opening and a full scroll down and back: median 16.7 ms on desktop and on a
  phone-sized window with the processor slowed four times; no frame over 34 ms in either.
- Reduced motion: the page loads finished and still, floor laid, every figure complete.
- GitHub paused, unreachable, account missing, no repositories: each shows its own plain message;
  the first two fall back to the list saved with the site, with its date, and a Try again button.
- 404 page served for a missing address.
- Keyboard: 52 stops in reading order, starting with "Skip to the work"; every one visible and
  ringed when focused.
- Contrast: body text 13.7:1, secondary text 6.0:1, links 9.4:1, construction lines 7.5:1.

## What was not checked

- A real phone. Everything above ran in Chrome on this Mac, at phone size and with the processor
  slowed. Touch scrolling on an actual mid-range Android is the check that is still owed.
- Safari and Firefox.
- A screen reader. The structure is semantic and each figure has a text description, but nobody has
  listened to it.
- Lighthouse on GitHub Pages itself, since nothing is published.

## Where it still falls short of a Site of the Day

My scores end at 8.4, and they are my own reading, not a jury's. The gaps I can see: the chapters share one layout, so the six transitions
differ in the figure but not in the page; there is no sound, no 3D and no page-to-page transition,
by choice; and the About and Contact sections are plain text set well, nothing more.

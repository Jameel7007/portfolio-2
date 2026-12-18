# Portfolio 2: the setting-out

A second portfolio for Thomas Mooney's GitHub projects. Where the first one
(`~/Code/portfolio`) is a 3D space scene, this one is a plaster wall being set out for tilework:
one point, a compass circle, a grid, a pattern, and then the page. Every pattern on it is a real
construction, computed in the browser. There are no pattern images.

**Live:** https://jameel7007.github.io/portfolio-2/

## See it

```bash
python3 tools/serve.py
```

Then open http://127.0.0.1:5253. The server is Python's built-in one with three changes so it
behaves like GitHub Pages: it compresses text files, serves `404.html` for a missing address, and
makes the browser check for newer files so edits show on reload.

Useful addresses while checking:

| Address | What it shows |
| --- | --- |
| `/?motion=still` | The finished, still version that reduced-motion and slow devices get |
| `/?motion=full` | Motion forced on, whatever the device says |
| `/?gh=rate-limit` | GitHub has paused requests: message plus the saved list |
| `/?gh=offline` | GitHub unreachable: message plus the saved list |
| `/?gh=offline&nofallback` | Unreachable and no saved list: message and a link to GitHub |
| `/?gh=not-found`, `/?gh=empty` | Wrong username, and an account with no repositories |
| `/anything-missing` | The 404 page |

## What is on the page

1. **Hero.** The name and tagline, and a zellige floor that sets itself out from one brass point:
   radius, circle, grid, inked lines, then 489 glazed pieces landing ring by ring (the count changes
   with the window). Click anywhere, or use "Move the point", and the floor lifts and is laid again
   from there.
2. **Selected work.** Six chapters. Each has a small figure of that project's own geometry that is
   drawn as you scroll and undrawn as you scroll back, then a real screenshot of the live site and
   links to the site and the code.

   | Chapter | The figure |
   | --- | --- |
   | From the Point | Circle, vesica, six circles, hexagon, sixfold rose, from one radius |
   | Rosette in Tesserae | A real 4,865-piece panel from the project's engine, laid in the engine's order |
   | Zellige Configurator | The same panel re-glazed twice without recutting a piece |
   | Muqarnas | The surviving quarter of the Takht-i Sulaymān plate (674 lines), turned three times about its centre |
   | Order in Space | Three mirrors and a point: move the point and squares become the 4.8.8 tiling |
   | Mashrabiya Light | A twelve-pointed lattice in elevation, and its light on the floor in plan as the sun drops |

3. **All projects.** Every public repository, read live from the GitHub API: sorted by stars, forks
   hidden, with language, stars and links.
4. **About, Skills, Contact.** About and Contact are the profile README's own words. Skills are
   counted from the repositories' languages and topics.

## Files

```
index.html            the page
404.html              the missing-page page
css/site.css          all styles
js/main.js            starts everything; scroll handling; the GitHub list
js/hero.js            the hero floor
js/geom/plane.js      the geometry: regular polygons, Hankin's method, the 4.8.8 field
js/figures/           one file per chapter figure, loaded only when its chapter is near
js/github.js          GitHub loading, errors and fallback   (from ~/Code/portfolio)
js/languages.js       language names and colours             (from ~/Code/portfolio)
js/config.js          username, repositories to leave out, extra skills
data/                 saved repository list, the Rosette panel, the Muqarnas plate lines
fonts/                Instrument Sans and Spline Sans Mono (SIL Open Font License)
img/                  screenshots of the six live sites, two sizes each
tools/                scripts used to build and check (not part of the site)
docs/                 study, concept, review log, how it works
captures/             screenshots taken during the study and the reviews (not part of the site)
```

## Tools

None of these are needed to run the site. The ones that drive a browser borrow `playwright-core`
from `~/Code/rosette/node_modules` and use the installed Google Chrome.

| Command | What it does |
| --- | --- |
| `python3 tools/serve.py` | Preview server on port 5253 |
| `node tools/update-snapshot.mjs` | Refresh `data/repos-snapshot.json`, the list shown when GitHub can't be reached |
| `node tools/shots.mjs r4` | Screenshot every section at desktop and phone size into `captures/review/r4` |
| `node tools/check.mjs r4` | Frame times, still version, GitHub error states, 404, keyboard order |
| `node tools/make-og.mjs` | Remake `og.png`, the link-preview picture, from the page |
| `node tools/export-rosette.mjs` | Remake `data/rosette-panel.json` from the Zellige Configurator engine |
| `node tools/capture-chapters.mjs` then `tools/make-images.sh` | Retake the six site screenshots and convert them |

## Publishing

The site is served by GitHub Pages from the `main` branch, so every push to `main` updates it.

- If the site moves, change the `canonical`, `og:url` and `og:image` addresses in `index.html`.
- `captures/` (screenshots from the study and the reviews) is kept on the author's computer and
  left out of the repository.
- Run `node tools/update-snapshot.mjs` now and then so the saved project list stays current.

## Read more

- `docs/study.md`: what each of the thirteen repositories is and what they share.
- `docs/concept.md`: the three directions considered and the brief that was built.
- `docs/review.md`: three review rounds, scores, what was fixed, and what was not checked.
- `docs/how-it-works.md`: the technical ideas in plain language, written for interviews.

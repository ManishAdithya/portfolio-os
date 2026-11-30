# Portfolio

My portfolio at [5h3nron.vercel.app](https://5h3nron.vercel.app): a scroll-driven site in seven chapters over dark abstract photography. The boot line bursts into tiles that build the 5H3NR0N wordmark; then each chapter hands over to the next with its own scrubbed, reversible motion (an aperture, a camera descent, an image carried into an inset, a tile that opens into the project fan, a two-panel finale). Fixed HUD with a chapter rail; phones get a lighter version and reduced motion gets plain sections. It's plain HTML, CSS and JavaScript, with no build step.

The earlier "Portfolio OS" version (a desktop operating system in the browser) is kept on the [`os-version`](https://github.com/ManishAdithya/portfolio-os/tree/os-version) branch.

## Edit the content

Everything on the page (about, projects, skills, write-ups, links) comes from **`content.js`**. Leave a field as `""` or an empty list to hide it.

| File | What it is |
|---|---|
| `content.js` | All the text, projects, skills and write-ups |
| `index.html` | Page structure |
| `styles.css` | Look and layout, including the phone layout |
| `main.js` | Fills the page from `content.js` and runs the chapters: every chapter is a fixed panel whose transforms, clips and text reveals are derived from the native scroll position (hold range + handoff range per chapter). Also the boot tile intro, project fan with click-to-play demos, toolkit and write-up track |
| `assets/` | Logo, project cover images (`*-poster.jpg`), demo GIFs, and section photos in `assets/bg/` (1280/2560/3840 px, free Unsplash photos) |
| `sw.js` | Only removes the old Portfolio OS offline cache from returning visitors' browsers |

## Run locally

```powershell
python -m http.server 5600
```

Then open http://localhost:5600.

## Deploy

Pushing to `main` deploys to Vercel. No build command is needed.

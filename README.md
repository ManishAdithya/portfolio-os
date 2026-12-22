# Portfolio

Source for my portfolio at [5h3nron.vercel.app](https://5h3nron.vercel.app). The whole page is strung along one ribbon of liquid chrome, drawn live with three.js. As you scroll, the same band bends from a knot into a path past the projects, a coil, a tall wave and finally a ring. Project demos play on the 3D cards. Phones get their own layout and a lighter ribbon, reduced-motion preferences are respected, and the page still works without 3D. Plain HTML, CSS and JavaScript, with no build step.

The earlier "Portfolio OS" version (a desktop operating system in the browser) is kept on the [`os-version`](https://github.com/ManishAdithya/portfolio-os/tree/os-version) branch.

## Edit the content

Profile information, projects, skills, write-ups, and links come from **`content.js`**. The section headings and the opening line are in `index.html`.

| File | What it is |
|---|---|
| `content.js` | All the text, projects, skills and write-ups |
| `index.html` | Page shell and section headings |
| `style.css` | Colours, type and composition, including the phone layout |
| `scene.js` | The 3D ribbon and project cards |
| `shared/site.js` | Fills the page from `content.js`, tracks scrolling, runs demos and project details |
| `shared/page.css` | Structure and text motion |
| `shared/vendor/` | three.js, with its MIT licence |
| `assets/` | Project covers (`<id>-cover.webp`, 16:9) and demo videos |
| `serve.mjs` | Local preview server, restricted to public site files |
| `sw.js` | Only removes the old Portfolio OS offline cache from returning visitors' browsers |

## Run locally

```powershell
node serve.mjs
```

Then open http://127.0.0.1:5602. No dependencies need to be installed.

## Deploy

Pushing to `main` deploys to Vercel. No build command is needed.

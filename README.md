# Portfolio

My portfolio at [5h3nron.vercel.app](https://5h3nron.vercel.app): a one-page site with an animated space hero, featured projects, toolkit, security write-ups and contact. It's plain HTML, CSS and JavaScript, with no build step.

The earlier "Portfolio OS" version (a desktop operating system in the browser) is kept on the [`os-version`](https://github.com/ManishAdithya/portfolio-os/tree/os-version) branch.

## Edit the content

Everything on the page (about, projects, skills, write-ups, links) comes from **`content.js`**. Leave a field as `""` or an empty list to hide it.

| File | What it is |
|---|---|
| `content.js` | All the text, projects, skills and write-ups |
| `index.html` | Page structure |
| `styles.css` | Look and layout, including the phone layout |
| `main.js` | Fills the page from `content.js`, plus the star field, nav, filters and scroll reveals |
| `assets/` | Logo and project demo GIFs |
| `sw.js` | Only removes the old Portfolio OS offline cache from returning visitors' browsers |

## Run locally

```powershell
python -m http.server 5600
```

Then open http://localhost:5600.

## Deploy

Pushing to `main` deploys to Vercel. No build command is needed.

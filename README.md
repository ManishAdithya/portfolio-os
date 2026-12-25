# Portfolio

Source for my portfolio at [5h3nron.vercel.app](https://5h3nron.vercel.app). A dragon flies through a thunderstorm from section to section, drawn live with three.js: his body follows his head along one long path, and lightning burns one project's screen into the next. Porunga, a small robot dragon, answers questions from the site's own content and flies you to any part of it. Rain and thunder are made in code and can be turned off. Phones get their own layout and a lighter scene, reduced-motion preferences are respected, and the page still works without 3D. Plain HTML, CSS and JavaScript, with no build step.

Earlier versions are kept on their own branches: [`os-version`](https://github.com/ManishAdithya/portfolio-os/tree/os-version) (a desktop operating system in the browser) and `ribbon-site` (one ribbon of liquid chrome).

## Edit the content

Profile information, projects, skills, write-ups, and links come from **`content.js`**. The section headings are in `storm/site.js`.

| File | What it is |
|---|---|
| `content.js` | All the text, projects, skills and write-ups |
| `index.html` | Page shell |
| `storm/site.js` | Builds the page, tracks scrolling, runs demos, details and the chat |
| `storm/site.css` | Colours, type and layout, including the phone version |
| `storm/scene.js` | Sky, clouds, lightning, name, project screen and camera |
| `storm/stops.js` | Where the dragon and Porunga rest in every section |
| `storm/flight.js` | The flight path, and bending the body along it |
| `storm/dragon.js`, `storm/porunga.js` | The two dragons |
| `storm/spine.js`, `storm/hover.js` | Porunga: his body and arms, and how he behaves |
| `storm/claw.js` | The loading screen: claw marks, and tearing them open |
| `storm/intro.js` | The opening |
| `storm/*.bin` | Sculpted heads, made by `node tools/bake.mjs` |
| `storm/guide.js` | What Porunga knows and how he answers |
| `storm/listen.js` | How Porunga works out what a question means |
| `storm/sound.js` | Rain, wind and thunder |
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

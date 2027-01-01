# Portfolio

Source for my portfolio at [5h3nron.vercel.app](https://5h3nron.vercel.app). The redesign uses dark satin abstractions, the Shenron identity, copper and teal accents, and large typography. Native scrolling drives an opening title sequence, an abstract image that contracts into a profile frame, an editorial passage, and a scene for each project with directional reveals. It includes project details, click-to-play demos, grouped skills, filterable articles, and a navigation console. Phones use a stacked layout. Reduced-motion preferences and the persistent motion toggle provide a static layout. Built with plain HTML, CSS and JavaScript, with no build step.

Earlier versions are kept on their own branches: [`dragon-version`](https://github.com/ManishAdithya/portfolio-os/tree/dragon-version) (a 3D dragon in a thunderstorm) and [`os-version`](https://github.com/ManishAdithya/portfolio-os/tree/os-version) (a desktop operating system in the browser).

## Edit the content

Profile information, projects, skills, write-ups, and links come from **`content.js`**. Empty project, skill, article, and experience lists hide their sections. Editorial headings and introductory labels are in `index.html`.

| File | What it is |
|---|---|
| `content.js` | All the text, projects, skills and write-ups |
| `index.html` | Page structure |
| `styles.css` | Look and layout, including the phone layout |
| `main.js` | Renders content and handles dialogs, demos, article filters and navigation commands |
| `motion.js` | Scroll scenes, section tracking, reading progress and motion preferences |
| `assets/` | Logo, project covers (`<id>-cover.webp`, 16:9) and demo videos (`-demo.mp4`, and a lighter `-demo-m.mp4` for phones). `abstract-satin.jpg` is the abstract background generated with the built-in image tool; its prompt is in `abstract-satin.prompt.txt` |
| `serve.mjs` | Local preview server, restricted to public site files |
| `sw.js` | Only removes the old Portfolio OS offline cache from returning visitors' browsers |

## Run locally

```powershell
node serve.mjs
```

Then open http://127.0.0.1:5602. No dependencies need to be installed.

## Deploy

Pushing to `main` deploys to Vercel. No build command is needed.

## Porunga

`porunga/` holds the assistant. `index.js` is the conversation and the scroll, `scene.js` the 3D stage, `hover.js` and `spine.js` how he moves, `guide.js` and `listen.js` what he knows. He answers from `content.js` and uses no AI service. The 3D loads only when the section comes near, and the conversation still works without it.

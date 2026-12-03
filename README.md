# DevPath

A free, self-paced course that takes you from zero to full-stack and DevOps:
HTML, CSS, JavaScript, TypeScript, Angular, React, Node, NestJS, SQL, PostgreSQL,
RabbitMQ, Redis, Docker, Kubernetes, Helm, CI/CD, cloud, observability, system design and more.

- 79 topics, 1,341 lessons, 127 runnable examples
- Every topic has an overview, short lessons, real-life scenarios, a recap and a concept checklist
- Code-editor style interface: explorer, tabs, outline, quick open (`/` or `Ctrl/Cmd + K`)
- Progress is saved in your browser (localStorage); nothing is sent anywhere

## Run locally

It is a static site with no build step. Serve the folder with any static server:

```bash
npx serve .
# or
python3 -m http.server 8080
```

Then open http://localhost:8080 (opening `index.html` directly from disk also works).

## Deploy

Any static host works, because the site is plain HTML, CSS and JavaScript:

- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root.
- **Netlify / Vercel / Cloudflare Pages:** import the repo, no build command, publish directory `.`.

## Project layout

| File | What it holds |
| --- | --- |
| `index.html` | The app: layout, styles and the engine that renders lessons |
| `start.js`, `fe.js`, `be.js`, `ops.js`, `projects.js`, `expert.js` | Core tracks and topics |
| `extras.js` | Topic overviews and recaps |
| `scenarios.js` | Real-life scenarios for each topic |
| `deep-*.js`, `more-*.js`, `edge-*.js`, `topics-more.js` | Deeper lessons, extra topics and edge cases |

Lessons are plain objects (`{ id, t: title, b: html body, ex: { l: language, c: code }, run }`)
pushed into `window.SCHOOL_TRACKS`, `window.SCHOOL_DEEP` and `window.SCHOOL_EXTRAS`.

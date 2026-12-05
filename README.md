# DevPath

A free, self-paced course that takes you from zero to full-stack and DevOps:
HTML, CSS, JavaScript, TypeScript, Angular, React, Node, NestJS, SQL, PostgreSQL,
RabbitMQ, Redis, Docker, Kubernetes, Helm, CI/CD, cloud, observability, system design and more.

- 85 topics, 2,111 lessons, 340 runnable examples, checked against current reference data (December 2026)
- 2,555 interview questions (including 462 real-world scenarios), covering every teaching lesson, grouped into categories
- Every topic has an overview, short lessons, real-life scenarios, a recap and a concept checklist
- Code-editor style interface: explorer, tabs, outline, quick open (`/` or `Ctrl/Cmd + K`)
- Progress and preferences are saved in your browser (localStorage); nothing is sent anywhere
- Preferences (gear in the left bar, or Ctrl/Cmd + ,): dark/light/system theme, accent colour, text size, line spacing, lesson and explorer width, code size and wrapping, live Try-it preview, interview answer mode and level filters, hide limited-support features, hide completed lessons, arrow-key navigation, reduce motion, and export/import/reset of your progress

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
| `prefs.js` | Preferences: applied before the page paints, saved in localStorage (`devpath-prefs-v1`), plus progress export/import/reset |
| `index.html` | The app: layout, styles and the engine that renders lessons |
| `start.js`, `fe.js`, `be.js`, `ops.js`, `projects.js`, `expert.js` | Core tracks and topics |
| `extras.js` | Topic overviews and recaps |
| `scenarios.js` | Real-life scenarios for each topic |
| `deep-*.js`, `more-*.js`, `edge-*.js`, `topics-more.js` | Deeper lessons, extra topics and edge cases |
| `gap-*.js` | Lessons that complete each topic (found by the coverage audit) |
| `ref-web.js`, `ref-tools.js` | Generated complete references: every HTML element, CSS property, JS built-in, HTTP header (with Baseline status), and every git/Docker/kubectl/Helm/Redis/PostgreSQL command and tsconfig option |
| `iq-*.js`, `iq2-*.js`, `iq3-*.js` | Interview questions and real-world scenario questions for every topic |
| `iqcat-*.js`, `iqcat3-*.js` | Categories for each topic's interview questions, and a type for every scenario |
| `iv-dsa.js`, `iv-sd.js`, `iv-method.js` | Interview Prep track: DSA coding patterns, system design, how to answer, behavioral |
| `interview.js` | Builds the per-topic interview lessons and the Interview Prep track |
| `zero-to-cloud.js` | Zero to Cloud: one shop built end to end (HTML to Azure, your own domain, Kubernetes, other clouds), with a "Your own app" step in every lesson and a capstone (generated from `../shoplite-reference`) |

Lessons are plain objects (`{ id, t: title, b: html body, ex: { l: language, c: code }, run }`)
pushed into `window.SCHOOL_TRACKS`, `window.SCHOOL_DEEP` and `window.SCHOOL_EXTRAS`.

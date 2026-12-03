(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ WEB & HTTP ================================ */
D.web = (D.web || []).concat([
{ after: 'how', id: 'urls', t: 'Anatomy of a URL',
  b: `<p>A URL has parts: <b>scheme</b> (<code>https</code>), <b>host</b>, optional <b>port</b>, <b>path</b>, <b>query string</b> (<code>?key=value</code>) and <b>fragment</b> (<code>#section</code>, never sent to the server). Special characters must be <b>percent-encoded</b> (a space becomes <code>%20</code>, or <code>+</code> inside a query string). The browser's <code>URL</code> and <code>URLSearchParams</code> objects build and read URLs safely.</p>`,
  ex: { l: 'js', c: `
const u = new URL("https://app.example.com:8443/tasks/lists?status=open&q=motor claim#top");
console.log(u.protocol, u.hostname, u.port, u.pathname);
console.log(u.searchParams.get("q"));          // "motor claim"
console.log(u.hash);                            // "#top"
u.searchParams.set("page", "2");
console.log(u.toString());                      // query re-encoded: the space becomes "+"
console.log(encodeURIComponent("motor claim")); // "motor%20claim"` }, run: true },
{ after: 'methods', id: 'idempotency', t: 'Safe and Idempotent Methods',
  b: `<div class="tw"><table><tr><th>Method</th><th>Safe (no changes)</th><th>Idempotent (repeat = same result)</th></tr>
<tr><td>GET, HEAD, OPTIONS</td><td>Yes</td><td>Yes</td></tr>
<tr><td>PUT, DELETE</td><td>No</td><td>Yes</td></tr>
<tr><td>POST</td><td>No</td><td>No</td></tr>
<tr><td>PATCH</td><td>No</td><td>Not guaranteed</td></tr></table></div>
<p>Why it matters: proxies and clients may <b>retry</b> idempotent requests automatically. To make a POST safe to retry (payments!), send an <code>Idempotency-Key</code> header and have the server remember results per key.</p>` },
{ after: 'headers', id: 'caching-http', t: 'HTTP Caching: Cache-Control, ETag, 304',
  b: `<ul><li><code>Cache-Control: max-age=31536000, immutable</code> for hashed files (<code>main.3f2a.js</code>): cached for a year.</li><li><code>Cache-Control: no-cache</code> for <code>index.html</code>: may store, but must revalidate each time.</li><li><code>no-store</code> for sensitive responses: never store.</li><li><code>private</code> vs <code>public</code>: whether shared caches (CDN) may keep it.</li><li><b>ETag</b>: the server sends a version tag; the browser sends <code>If-None-Match</code>; if unchanged the server answers <b>304 Not Modified</b> with no body.</li><li><code>Vary: Accept-Encoding</code> tells caches which request headers change the response.</li></ul>`,
  ex: { l: 'bash', c: `
curl -sI https://example.com/ | grep -i -E 'cache-control|etag|last-modified'
curl -sI -H 'If-None-Match: "abc123"' https://example.com/      # 304 if the ETag still matches` } },
{ id: 'content-negotiation', t: 'Content Types, Encoding and Negotiation',
  b: `<ul><li><code>Content-Type</code> says what the body is (<code>application/json; charset=utf-8</code>, <code>multipart/form-data</code> for uploads, <code>text/html</code>).</li><li><code>Accept</code> says what the client wants back; <code>Accept-Language</code> the language.</li><li><code>Content-Encoding: gzip|br</code>: compressed body; <code>Accept-Encoding</code> advertises support.</li><li><code>Content-Disposition: attachment; filename="report.pdf"</code> makes the browser download.</li><li>Wrong content types cause bugs: JSON parsed as text, or scripts blocked by <code>X-Content-Type-Options: nosniff</code>.</li></ul>` },
{ after: 'rest', id: 'api-errors', t: 'Errors, Pagination and Long Operations in HTTP APIs',
  b: `<ul><li>Return a consistent error shape, e.g. RFC 9457 <b>problem details</b>: <code>{ "type", "title", "status", "detail" }</code>.</li><li>400 bad input, 401 not signed in, 403 not allowed, 404 not found, 409 conflict, 422 validation, 429 too many requests (with <code>Retry-After</code>), 5xx server faults.</li><li>Pagination: offset (<code>?page=3</code>, simple) or cursor (<code>?after=abc</code>, stable with live data).</li><li>Long operations: return <b>202 Accepted</b> with a status URL to poll, or notify via events.</li><li>Concurrency: <code>If-Match</code> with an ETag prevents overwriting someone else's change (412 Precondition Failed).</li></ul>` },
{ id: 'fetch', t: 'fetch in Depth: Timeouts, Cancel, Streams',
  b: `<ul><li><code>fetch</code> only rejects on network errors; you must check <code>res.ok</code> for 4xx/5xx.</li><li><code>AbortController</code> cancels a request; <code>AbortSignal.timeout(ms)</code> adds a timeout.</li><li><code>credentials: 'include'</code> sends cookies cross-origin (needs CORS to allow it).</li><li><code>res.body</code> is a stream you can read piece by piece (progress, streamed AI answers).</li></ul>`,
  ex: { l: 'js', c: `
async function getJson(url, ms = 3000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error("HTTP " + res.status);
  return res.json();
}
getJson("https://httpbin.org/status/404").catch(e => console.log("caught:", e.message));
const ctrl = new AbortController();
fetch("https://httpbin.org/delay/5", { signal: ctrl.signal }).catch(e => console.log("cancelled:", e.name));
ctrl.abort();` }, run: true },
{ after: 'live', id: 'http-security', t: 'Same-Origin Policy, Cookies Attributes and Preflight',
  b: `<ul><li><b>Origin</b> = scheme + host + port. Scripts can only read responses from their own origin unless the server allows it with CORS.</li><li>A <b>preflight</b> (<code>OPTIONS</code>) is sent before "non-simple" requests (custom headers, JSON body, PUT/DELETE); the server must answer with <code>Access-Control-Allow-*</code> headers.</li><li>Cookie attributes: <code>HttpOnly</code> (no JS access), <code>Secure</code> (HTTPS only), <code>SameSite=Lax|Strict|None</code> (cross-site sending), <code>Domain</code>, <code>Path</code>, <code>Max-Age</code>.</li><li><b>Site</b> vs origin: <code>a.example.com</code> and <code>b.example.com</code> are different origins but the same site.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Web & HTTP Concept Checklist',
  b: checklist('web', [
    ['Basics', [['How the web works', 'how', 'How the Web Works'], ['URL anatomy and encoding', 'urls', 'URLs'], ['Methods and status codes', 'methods', 'Methods'], ['Safe and idempotent methods', 'idempotency', 'Idempotency'], ['Headers, cookies, CORS', 'headers', 'Headers']]],
    ['Intermediate', [['HTTP caching, ETag, 304', 'caching-http', 'Caching'], ['Content types and negotiation', 'content-negotiation', 'Content Types'], ['REST APIs', 'rest', 'REST'], ['Errors, pagination, 202, If-Match', 'api-errors', 'API Errors'], ['fetch, timeouts, cancellation', 'fetch', 'fetch']]],
    ['Advanced', [['SSE and WebSockets', 'live', 'Live Updates'], ['Same-origin, preflight, cookie attributes', 'http-security', 'Origins & Cookies'], ['Browser DevTools', 'devtools', 'DevTools']]]
  ]) }
]);

/* ================================ BUILD TOOLS ================================ */
D['fe-tooling'] = (D['fe-tooling'] || []).concat([
{ after: 'build', id: 'modules-bundling', t: 'Modules, Bundling and Tree-Shaking',
  b: `<ul><li><b>ES modules</b> (<code>import</code>/<code>export</code>) are static, so tools can see which exports are used.</li><li><b>Bundlers</b> (esbuild, Vite/Rollup, webpack) combine modules into a few files.</li><li><b>Tree-shaking</b> drops unused exports; it fails with side-effect code and CommonJS (<code>require</code>).</li><li><b>Code splitting</b>: dynamic <code>import()</code> creates separate chunks loaded on demand (lazy routes).</li><li><b>Minification</b> shortens names and removes whitespace; <b>source maps</b> map it back for debugging.</li><li><b>Content hashing</b> in file names enables long caching.</li></ul>` },
{ id: 'bundle-analysis', t: 'Analysing and Shrinking Bundles',
  b: `<ol class="flow"><li><span>Build with stats: <code>ng build --stats-json</code> (or Vite's <code>rollup-plugin-visualizer</code>).</span></li><li><span>Open the treemap (esbuild analyser, <code>source-map-explorer</code>) and find the biggest pieces.</span></li><li><span>Replace heavy libraries (whole lodash, moment) with lighter ones or native APIs.</span></li><li><span>Lazy-load big editors and charts (<code>@defer</code>, dynamic import).</span></li><li><span>Set <b>budgets</b> so builds fail when bundles grow too much.</span></li></ol>` },
{ after: 'runtime-config', id: 'env-targets', t: 'Browser Targets, Polyfills and Transpiling',
  b: `<ul><li><b>Browserslist</b> lists which browsers you support; tools use it to decide how much modern syntax to convert.</li><li><b>Transpiling</b> converts newer syntax (e.g. TypeScript → JavaScript); <b>polyfills</b> add missing APIs at runtime.</li><li>Supporting fewer old browsers means smaller, faster code.</li></ul>` },
{ after: 'performance', id: 'web-vitals', t: 'Core Web Vitals in Practice',
  b: `<div class="tw"><table><tr><th>Metric</th><th>Measures</th><th>Good</th><th>Common fixes</th></tr>
<tr><td>LCP</td><td>When the main content appears</td><td>&lt; 2.5 s</td><td>Faster server, preload hero image, less render-blocking CSS/JS</td></tr>
<tr><td>INP</td><td>Delay after clicks and typing</td><td>&lt; 200 ms</td><td>Break long tasks, less work per event, debounce</td></tr>
<tr><td>CLS</td><td>Layout jumping</td><td>&lt; 0.1</td><td>Set image sizes, reserve space for late content</td></tr></table></div>
<p>Measure in the lab (Lighthouse) and in the field (the <code>web-vitals</code> library sending real-user data).</p>` },
{ after: 'fe-tests', id: 'monorepo-tools', t: 'Monorepo Tooling: Nx, Workspaces, Caching',
  b: `<ul><li><b>Workspaces</b> (npm/pnpm/bun) link local packages together.</li><li><b>Nx</b> or Turborepo know the project graph: build or test only what a change <b>affects</b>, and <b>cache</b> results locally or remotely.</li><li>Enforce boundaries (apps may import libs, not the other way round) with lint rules.</li><li>One lockfile, consistent dependency versions.</li></ul>` },
{ id: 'linting', t: 'Linting, Formatting and Git Hooks',
  b: `<ul><li><b>ESLint</b> finds bug patterns and enforces rules; <b>Prettier</b> formats code consistently.</li><li>Run them in the editor, in a pre-commit hook (husky + lint-staged on changed files only) and in CI.</li><li>Type checking (<code>tsc --noEmit</code>) is a separate step; bundlers like esbuild don't type-check.</li><li>Avoid disabling rules without a comment explaining why.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Build Tools & Performance Concept Checklist',
  b: checklist('fe-tooling', [
    ['Basics', [['What a build does', 'build', 'Build'], ['Modules, bundling, tree-shaking, splitting', 'modules-bundling', 'Bundling'], ['Dev server, live reload, proxy', 'dev-server', 'Dev Server'], ['Runtime configuration', 'runtime-config', 'Runtime Config'], ['Browser targets and polyfills', 'env-targets', 'Targets']]],
    ['Intermediate', [['Browser storage', 'storage', 'Storage'], ['Web performance', 'performance', 'Performance'], ['Core Web Vitals', 'web-vitals', 'Web Vitals'], ['Analysing bundles and budgets', 'bundle-analysis', 'Bundle Analysis'], ['Linting, formatting, hooks', 'linting', 'Linting']]],
    ['Advanced', [['Testing the frontend', 'fe-tests', 'FE Tests'], ['Monorepos, affected builds, caching', 'monorepo-tools', 'Monorepos']]]
  ]) }
]);

/* ================================ BROWSERS ================================ */
D.browser = (D.browser || []).concat([
{ after: 'pipeline', id: 'event-loop', t: 'The Browser Event Loop and Rendering Frames',
  b: `<p>The main thread runs one task at a time: a task (script, click handler), then all <b>microtasks</b> (promise callbacks), then possibly a <b>render</b> (styles, layout, paint) about every 16 ms at 60 fps. Long tasks (&gt; 50 ms) delay clicks and frames. <code>requestAnimationFrame</code> runs just before the next paint; <code>requestIdleCallback</code> runs when idle.</p>`,
  ex: { l: 'js', c: `
console.log("1 script");
setTimeout(() => console.log("4 timer task"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
requestAnimationFrame(() => console.log("5 before next paint (usually)"));
console.log("2 script end");` }, run: true },
{ after: 'reflow', id: 'compositing', t: 'Layers, Compositing and Smooth Animation',
  b: `<ul><li>Changing <code>transform</code> and <code>opacity</code> can be done by the <b>compositor</b> on the GPU without layout or paint: smooth animations.</li><li>Animating <code>width</code>, <code>top</code>, <code>margin</code> triggers layout every frame: janky.</li><li><code>will-change: transform</code> hints a layer; overusing it wastes memory.</li><li><b>Layout thrashing</b>: reading layout (<code>offsetHeight</code>) right after writing styles in a loop forces repeated layouts. Batch reads, then writes.</li><li><code>content-visibility: auto</code> skips rendering off-screen sections.</li></ul>` },
{ id: 'workers', t: 'Web Workers and Off-Main-Thread Work',
  b: `<ul><li>A <b>Web Worker</b> runs JavaScript on another thread (no DOM access), talking via <code>postMessage</code>. Use it for parsing large files, diffing, heavy calculations.</li><li>Transferable objects (ArrayBuffer) move data without copying.</li><li><b>SharedWorker</b> is shared between tabs; <b>Service Worker</b> sits between the page and the network (see PWAs).</li><li>Code editors like Monaco run language services in workers.</li></ul>` },
{ after: 'loading', id: 'resource-hints', t: 'Resource Hints and Loading Priorities',
  b: `<ul><li><code>&lt;link rel="preconnect"&gt;</code>: open a connection early to an important origin.</li><li><code>rel="preload"</code>: fetch a critical font or image now.</li><li><code>rel="prefetch"</code>: fetch something likely needed for the next page, at low priority.</li><li><code>fetchpriority="high"</code> on the hero image; <code>loading="lazy"</code> on images below the fold.</li><li>Scripts: <code>defer</code> (run in order after parsing) or <code>async</code> (run when ready); <code>type="module"</code> is deferred by default.</li></ul>` },
{ after: 'cache-storage', id: 'memory-leaks', t: 'Memory and Leaks in the Browser',
  b: `<ul><li>Leaks come from things that keep references alive: event listeners never removed, intervals never cleared, subscriptions never unsubscribed, detached DOM nodes kept in arrays, ever-growing caches.</li><li>Find them in DevTools <b>Memory</b>: take a heap snapshot, repeat an action, take another, compare; search "Detached".</li><li>Single-page apps leak more because the page never reloads.</li></ul>` },
{ id: 'security-model', t: 'Browser Security Model',
  b: `<ul><li><b>Same-origin policy</b> isolates sites from each other.</li><li><b>Site isolation</b>: different sites run in separate processes.</li><li><b>Sandboxed iframes</b> (<code>sandbox</code> attribute) limit what embedded content may do; this course's Try-it boxes use them.</li><li><b>CSP</b>, <b>Permissions-Policy</b> (camera, geolocation) and <b>COOP/COEP</b> headers tighten things further.</li><li>Browser extensions can read pages: never assume the page is private from them.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'How Browsers Work Concept Checklist',
  b: checklist('browser', [
    ['Basics', [['URL to pixels', 'pipeline', 'Pipeline'], ['Event loop and frames', 'event-loop', 'Event Loop'], ['Reflow, repaint, main thread', 'reflow', 'Reflow']]],
    ['Intermediate', [['Compositing and smooth animation', 'compositing', 'Compositing'], ['Loading resources', 'loading', 'Loading'], ['Resource hints and priorities', 'resource-hints', 'Resource Hints'], ['Browser caching', 'cache-storage', 'Caching']]],
    ['Advanced', [['Web Workers', 'workers', 'Workers'], ['Memory leaks', 'memory-leaks', 'Memory'], ['Browser security model', 'security-model', 'Security Model'], ['DevTools and Lighthouse', 'devtools', 'DevTools']]]
  ]) }
]);

/* ================================ PWA ================================ */
D.pwa = (D.pwa || []).concat([
{ after: 'sw', id: 'sw-lifecycle', t: 'Service Worker Lifecycle and Updates',
  b: `<ol class="flow"><li><span><b>Register</b>: the page registers <code>sw.js</code> (HTTPS or localhost only).</span></li><li><span><b>Install</b>: the worker pre-caches files.</span></li><li><span><b>Waiting</b>: a new version waits until all tabs using the old one close.</span></li><li><span><b>Activate</b>: it cleans old caches and takes control.</span></li></ol>
<p>Users can get stuck on old versions. Show an "Update available, reload" prompt (Angular's <code>SwUpdate</code>), or call <code>skipWaiting()</code> carefully. Serve <code>sw.js</code> itself with no caching.</p>` },
{ after: 'strategies', id: 'offline-data', t: 'Offline Data and Sync',
  b: `<ul><li>Store data in <b>IndexedDB</b> (via a helper like <code>idb</code> or Dexie) for offline use.</li><li>Queue changes made offline and send them when back online (Background Sync where supported, or on the <code>online</code> event).</li><li>Plan for <b>conflicts</b>: last write wins, server version check (409), or merge.</li><li>Show clear online/offline status and pending changes.</li></ul>` },
{ id: 'install-ux', t: 'Installability and Platform Features',
  b: `<ul><li>Installable when served over HTTPS with a valid manifest (name, icons, start URL, display) and a service worker.</li><li>Capture <code>beforeinstallprompt</code> to show your own install button (Chromium browsers).</li><li>iOS supports install from Safari's Share menu, and web push for installed apps.</li><li>Extra APIs: share sheet (<code>navigator.share</code>), badges, file handling, shortcuts.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'PWA Concept Checklist',
  b: checklist('pwa', [
    ['Basics', [['What a PWA is', 'what', 'What'], ['Manifest', 'manifest', 'Manifest'], ['Installability', 'install-ux', 'Install']]],
    ['Intermediate', [['Service workers', 'sw', 'Service Workers'], ['Lifecycle and updates', 'sw-lifecycle', 'Lifecycle'], ['Caching strategies', 'strategies', 'Strategies']]],
    ['Advanced', [['Offline data, sync and conflicts', 'offline-data', 'Offline Data'], ['Push and background sync', 'push', 'Push']]]
  ]) }
]);

/* ================================ REAL-TIME ================================ */
D.realtime = (D.realtime || []).concat([
{ after: 'websocket', id: 'protocols', t: 'Message Protocols, Heartbeats and Auth',
  b: `<ul><li>Define message envelopes: <code>{ type, id, payload }</code>, with versioning.</li><li><b>Heartbeats</b> (ping/pong every ~30 s) detect dead connections; proxies often close idle ones after 60 s.</li><li><b>Auth</b>: browsers can't set headers on WebSocket; use a cookie, or a short-lived token in the first message (avoid long-lived tokens in URLs, they end up in logs).</li><li>Re-check permissions when subscribing to a channel, not just at connect time.</li></ul>` },
{ after: 'reconnect', id: 'backoff', t: 'Reconnect Backoff with Jitter',
  b: `<p>If a server restarts, thousands of clients reconnect at once and can knock it over again. Wait longer after each failure (exponential backoff), with a cap, and add randomness (jitter) so clients spread out.</p>`,
  ex: { l: 'js', c: `
function delay(attempt, base = 500, cap = 30000) {
  const exp = Math.min(cap, base * 2 ** attempt);
  return Math.round(Math.random() * exp);          // "full jitter"
}
for (let a = 0; a < 8; a++) console.log("attempt", a, "wait", delay(a), "ms (max", Math.min(30000, 500 * 2 ** a) + ")");` }, run: true },
{ id: 'presence', t: 'Presence, Typing Indicators and Collaboration',
  b: `<ul><li><b>Presence</b> ("who's online/viewing"): heartbeats per user, expire after missing a few (Redis keys with TTL).</li><li>Typing indicators: send at most every few seconds; expire automatically.</li><li><b>Collaborative editing</b> needs conflict-free merging: <b>OT</b> (operational transforms, Google Docs) or <b>CRDTs</b> (Yjs, Automerge).</li><li>Optimistic updates: show the change at once, reconcile when the server confirms.</li></ul>` },
{ after: 'scaling', id: 'backpressure', t: 'Fan-Out, Backpressure and Delivery Guarantees',
  b: `<ul><li>With many server instances, use a shared bus (Redis pub/sub, RabbitMQ fanout) so every instance can reach its own clients.</li><li>Slow clients: cap per-connection send buffers; drop or coalesce updates (send the latest state, not every change).</li><li>Real-time delivery is "best effort": persist important things and let clients fetch what they missed (last event id, since timestamp).</li><li>Managed services: Azure Web PubSub, Ably, Pusher.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Real-Time Web Concept Checklist',
  b: checklist('realtime', [
    ['Basics', [['Polling vs SSE vs WebSocket', 'choose', 'Choosing'], ['WebSockets in practice', 'websocket', 'WebSockets'], ['Protocols, heartbeats, auth', 'protocols', 'Protocols']]],
    ['Intermediate', [['Reconnects and missed messages', 'reconnect', 'Reconnects'], ['Backoff with jitter', 'backoff', 'Backoff'], ['Presence and collaboration', 'presence', 'Presence']]],
    ['Advanced', [['Scaling real-time servers', 'scaling', 'Scaling'], ['Fan-out, backpressure, guarantees', 'backpressure', 'Backpressure']]]
  ]) }
]);

/* ================================ NGRX ================================ */
D.ngrx = (D.ngrx || []).concat([
{ after: 'signal-store', id: 'signal-store-deep', t: 'SignalStore Features: Computed, Methods, rxMethod, Entities',
  b: `<p>SignalStore is built from features: <code>withState</code>, <code>withComputed</code>, <code>withMethods</code>, <code>withHooks</code>, and add-ons like <code>withEntities</code> (normalised collections) and <code>rxMethod</code> (RxJS-powered methods for search-as-you-type).</p>`,
  ex: { l: 'ts', c: `
export const TasksStore = signalStore(
  { providedIn: 'root' },
  withEntities<Task>(),
  withState({ query: '', loading: false }),
  withComputed(({ entities }) => ({ openCount: computed(() => entities().filter(t => t.status === 'open').length) })),
  withMethods((store, api = inject(TasksApi)) => ({
    search: rxMethod<string>(pipe(
      debounceTime(300),
      tap(query => patchState(store, { query, loading: true })),
      switchMap(query => api.search(query).pipe(
        tapResponse({
          next: tasks => patchState(store, setAllEntities(tasks), { loading: false }),
          error: () => patchState(store, { loading: false }),
        }))),
    )),
  })),
  withHooks({ onInit: (store) => store.search('') }),
);` } },
{ after: 'classic', id: 'reducer-purity', t: 'Immutability and Pure Reducers',
  b: `<p>A reducer must be <b>pure</b>: same input, same output, no side effects, never mutating the old state. Return new objects; change detection and selectors rely on reference changes.</p>`,
  ex: { l: 'js', c: `
function reducer(state, action) {
  switch (action.type) {
    case "task/completed":
      return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...t, done: true } : t) };
    default:
      return state;
  }
}
const s1 = { tasks: [{ id: 1, done: false }, { id: 2, done: false }] };
const s2 = reducer(s1, { type: "task/completed", id: 1 });
console.log(s1.tasks[0].done, s2.tasks[0].done);       // false true
console.log(s1.tasks[1] === s2.tasks[1]);               // true: unchanged items are reused` }, run: true },
{ after: 'effects', id: 'selectors-deep', t: 'Memoised Selectors and Entity Adapters',
  b: `<ul><li><code>createSelector</code> remembers the last inputs and returns the cached result when they haven't changed: cheap to call often.</li><li>Compose selectors from smaller ones; selectors with props become factory functions.</li><li><code>@ngrx/entity</code> stores collections as <code>{ ids, entities }</code> for fast lookups and simple updates.</li><li><code>@ngrx/router-store</code> puts route state in the store.</li></ul>` },
{ id: 'testing-ngrx', t: 'Testing NgRx',
  b: `<ul><li>Reducers and selectors are pure functions: test them with plain inputs and outputs.</li><li>Effects: provide mock actions (<code>provideMockActions</code>) and mock services; check the actions emitted (marble tests help).</li><li>Components: <code>provideMockStore</code> with initial state and overridden selectors.</li><li>SignalStore: create it in <code>TestBed</code> with mocked dependencies and assert signals.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'NgRx Concept Checklist',
  b: checklist('ngrx', [
    ['Basics', [['When you need a store', 'when', 'When'], ['SignalStore', 'signal-store', 'SignalStore'], ['SignalStore features: computed, methods, rxMethod, entities', 'signal-store-deep', 'SignalStore Features']]],
    ['Intermediate', [['Actions, reducers, selectors', 'classic', 'Classic Store'], ['Pure reducers and immutability', 'reducer-purity', 'Pure Reducers'], ['Effects', 'effects', 'Effects'], ['Memoised selectors and entities', 'selectors-deep', 'Selectors']]],
    ['Advanced', [['Testing NgRx', 'testing-ngrx', 'Testing'], ['DevTools and good practice', 'devtools', 'DevTools']]]
  ]) }
]);

/* ================================ DESIGN SYSTEMS ================================ */
D['design-systems'] = (D['design-systems'] || []).concat([
{ after: 'tokens', id: 'token-tiers', t: 'Token Tiers: Primitive, Semantic, Component',
  b: `<ul><li><b>Primitive</b> tokens are raw values: <code>--blue-600: #2563eb</code>.</li><li><b>Semantic</b> tokens say what they're for: <code>--color-primary: var(--blue-600)</code>, <code>--color-text-muted</code>.</li><li><b>Component</b> tokens: <code>--button-bg: var(--color-primary)</code>.</li><li>Apps use semantic/component tokens only; themes (dark mode, brands) swap what they point to.</li><li>Tokens are often authored once (JSON, Figma variables) and generated for CSS, iOS and Android (Style Dictionary).</li></ul>` },
{ after: 'components', id: 'api-design', t: 'Designing Component APIs',
  b: `<ul><li>Small, consistent inputs: <code>size="sm|md|lg"</code>, <code>variant="primary|secondary"</code> everywhere.</li><li>Prefer composition (content projection/slots) over dozens of boolean inputs.</li><li>Accessible by default: labels, keyboard support, focus styles built in.</li><li>Controlled and uncontrolled modes; work with forms (ControlValueAccessor in Angular).</li><li>Document do's and don'ts with examples.</li></ul>` },
{ id: 'versioning', t: 'Versioning, Releasing and Migrating',
  b: `<ul><li>Publish the library with <b>semantic versions</b>; breaking changes only in major versions.</li><li>Changelogs and deprecation warnings a version before removal.</li><li>Codemods or schematics (<code>ng update</code>) to migrate apps automatically.</li><li>Pin library versions in apps and bump deliberately, testing visually.</li></ul>` },
{ after: 'storybook', id: 'docs-a11y', t: 'Documentation and Accessibility Checks',
  b: `<ul><li>Each component: purpose, examples, inputs/outputs table, accessibility notes, and usage guidance.</li><li>Storybook add-ons: controls, docs pages, the a11y panel (axe) per story.</li><li>Interaction tests in stories (<code>play</code> functions) check keyboard and click behaviour.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Design Systems Concept Checklist',
  b: checklist('design-systems', [
    ['Basics', [['What a design system is', 'what', 'What'], ['Tokens and theming', 'tokens', 'Tokens'], ['Primitive, semantic, component tokens', 'token-tiers', 'Token Tiers']]],
    ['Intermediate', [['Building library components', 'components', 'Components'], ['Component API design', 'api-design', 'API Design'], ['Storybook', 'storybook', 'Storybook'], ['Docs and accessibility checks', 'docs-a11y', 'Docs & A11y']]],
    ['Advanced', [['Visual regression tests', 'visual-tests', 'Visual Tests'], ['Versioning and migrations', 'versioning', 'Versioning']]]
  ]) }
]);

/* ================================ MICRO-FRONTENDS ================================ */
D.microfrontends = (D.microfrontends || []).concat([
{ after: 'how', id: 'module-federation', t: 'Module Federation in Practice',
  b: `<ul><li>A <b>host</b> app loads <b>remotes</b> at runtime from their own URLs via a manifest.</li><li><b>Shared</b> dependencies (Angular, RxJS) load once; version mismatches are the most common problem.</li><li>Native Federation does the same with ES modules and import maps (works with esbuild).</li><li>Remotes deploy independently; the host just points to the new manifest.</li></ul>`,
  ex: { l: 'ts', c: `
// host routes: load a remote's routes at runtime
{ path: 'billing', loadChildren: () => loadRemoteModule('billing', './routes').then(m => m.BILLING_ROUTES) }` } },
{ id: 'communication', t: 'Communication, Routing and Shared State',
  b: `<ul><li>Keep micro-frontends loosely coupled: communicate via URL, custom DOM events or a small event bus, not shared stores.</li><li>The shell owns top-level routing, auth and layout.</li><li>Shared design system and tokens keep the look consistent.</li><li>Avoid sharing large state; each team owns its own data fetching.</li></ul>` },
{ after: 'rules', id: 'tradeoffs', t: 'Costs, Testing and When Not To',
  b: `<ul><li>Costs: duplicated dependencies, harder debugging across bundles, version skew, more infrastructure.</li><li>Test each remote alone, plus contract tests on what the shell passes in, plus a few end-to-end journeys.</li><li>Not worth it for one team or a small app: a well-structured monorepo with lazy routes gives most of the benefits.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Micro-Frontends Concept Checklist',
  b: checklist('microfrontends', [
    ['Basics', [['What micro-frontends are', 'what', 'What'], ['Ways to combine them', 'how', 'How']]],
    ['Intermediate', [['Module and Native Federation', 'module-federation', 'Federation'], ['Communication, routing, state', 'communication', 'Communication']]],
    ['Advanced', [['Rules that make it work', 'rules', 'Rules'], ['Costs, testing, when not to', 'tradeoffs', 'Trade-offs']]]
  ]) }
]);

/* ================================ VUE & SVELTE ================================ */
D['vue-svelte'] = (D['vue-svelte'] || []).concat([
{ after: 'vue', id: 'vue-deep', t: 'Vue in Depth: Reactivity, Composables, Pinia, Nuxt',
  b: `<ul><li><code>ref</code> (single value, <code>.value</code>) and <code>reactive</code> (object) are reactive; <code>computed</code> derives; <code>watch</code>/<code>watchEffect</code> run side effects.</li><li><b>Composables</b> (<code>useTasks()</code>) share logic, like React hooks or Angular services.</li><li>Props down, <code>emit</code> events up; <code>v-model</code> for two-way binding; slots for content.</li><li><b>Pinia</b> is the state store; <b>Vue Router</b> handles routes.</li><li><b>Nuxt</b> is to Vue what Next.js is to React: server rendering, file routing.</li></ul>`,
  ex: { l: 'html', c: `
<script setup>
import { ref, computed } from 'vue';
const tasks = ref([{ id: 1, title: 'Review claim', done: false }]);
const open = computed(() => tasks.value.filter(t => !t.done).length);
</script>
<template>
  <p>{{ open }} open</p>
  <label v-for="t in tasks" :key="t.id"><input type="checkbox" v-model="t.done"> {{ t.title }}</label>
</template>` } },
{ after: 'svelte', id: 'svelte-deep', t: 'Svelte 5 Runes and SvelteKit',
  b: `<ul><li>Svelte compiles components into small, direct DOM code (no virtual DOM).</li><li><b>Runes</b>: <code>$state</code>, <code>$derived</code>, <code>$effect</code>, <code>$props</code>, similar to signals.</li><li><b>SvelteKit</b>: routing, server <code>load</code> functions, form actions, SSR and adapters for many hosts.</li></ul>`,
  ex: { l: 'html', c: `
<script>
  let count = $state(0);
  let double = $derived(count * 2);
</script>
<button onclick={() => count++}>Clicked {count} (double {double})</button>` } },
{ after: '$end', id: 'checklist', t: 'Vue & Svelte Concept Checklist',
  b: checklist('vue-svelte', [
    ['Vue', [['Vue essentials', 'vue', 'Vue'], ['Reactivity, composables, Pinia, Nuxt', 'vue-deep', 'Vue in Depth']]],
    ['Svelte', [['Svelte essentials', 'svelte', 'Svelte'], ['Runes and SvelteKit', 'svelte-deep', 'Svelte 5']]],
    ['Compare', [['Angular, React, Vue, Svelte compared', 'compare', 'Comparison']]]
  ]) }
]);

/* ================================ MOBILE ================================ */
D.mobile = (D.mobile || []).concat([
{ after: 'react-native', id: 'native-basics', t: 'Native Basics: Swift and Kotlin in One Page',
  b: `<ul><li><b>iOS</b>: Swift + SwiftUI, built in Xcode, distributed via the App Store (TestFlight for testers).</li><li><b>Android</b>: Kotlin + Jetpack Compose, built in Android Studio, distributed via Google Play.</li><li>Both use declarative UI (like React/Angular templates), with state driving the screen.</li><li><b>Flutter</b> (Dart) draws its own UI on both platforms from one codebase.</li></ul>` },
{ id: 'mobile-concerns', t: 'Mobile-Specific Concerns',
  b: `<ul><li><b>Lifecycle</b>: apps are paused and killed by the OS; save state and resume gracefully.</li><li><b>Offline and flaky networks</b>: cache data, retry, sync later.</li><li><b>Permissions</b> (camera, location, notifications) asked at the moment they're needed.</li><li><b>Deep links</b> (universal/app links) open the app at a screen from a URL.</li><li><b>Secure storage</b>: Keychain/Keystore for tokens, never plain storage.</li><li><b>Push</b>: APNs (Apple) and FCM (Google).</li></ul>` },
{ after: 'mobile-backend', id: 'release-mobile', t: 'Releasing Mobile Apps',
  b: `<ul><li>Signing certificates and provisioning; build pipelines (Fastlane, EAS, Codemagic).</li><li>Store review can take days: you can't roll back instantly, so use feature flags and staged rollouts.</li><li>Old app versions stay in use for months: keep APIs backward compatible and add a "minimum supported version" check.</li><li>Crash reporting (Crashlytics, Sentry) and over-the-air JS updates for React Native/Capacitor within store rules.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Mobile Apps Concept Checklist',
  b: checklist('mobile', [
    ['Basics', [['Four ways to reach mobile users', 'options', 'Options'], ['Capacitor and Ionic', 'capacitor', 'Capacitor'], ['React Native', 'react-native', 'React Native'], ['Swift, Kotlin, Flutter', 'native-basics', 'Native']]],
    ['Intermediate', [['Lifecycle, offline, permissions, deep links, storage', 'mobile-concerns', 'Mobile Concerns'], ['Backends for mobile', 'mobile-backend', 'Backends']]],
    ['Advanced', [['Releasing, staged rollouts, version support', 'release-mobile', 'Releasing']]]
  ]) }
]);

})(window.SCHOOL_DEEP);

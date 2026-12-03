(function () {
  var OR = window.SCHOOL_OR, S = window.SCHOOL_SCENARIOS, add = window.SCHOOL_ADD_TOPICS;
  function T(after, topic) { add.push({ track: 'fe', after: after, topic: topic }); }

  /* =================== HOW BROWSERS WORK =================== */
  T('fe-tooling', { id: 'browser', name: 'How Browsers Work', level: 'int', blurb: 'From URL to pixels: parsing, the render pipeline, reflow, the main thread and caching.', lessons: [
  { id: 'pipeline', t: 'From URL to Pixels',
    b: `<ol class="flow"><li><span>DNS lookup, TCP + TLS connection, HTTP request.</span></li><li><span>HTML arrives and is <b>parsed</b> into the DOM, top to bottom.</span></li><li><span>CSS is parsed into the <b>CSSOM</b>. CSS blocks rendering until it loads.</span></li><li><span>Scripts without <code>defer</code>/<code>async</code> <b>block</b> parsing while they download and run.</span></li><li><span>DOM + CSSOM → <b>render tree</b> (only visible things).</span></li><li><span><b>Layout</b>: calculate sizes and positions.</span></li><li><span><b>Paint</b>: fill pixels. <b>Composite</b>: combine layers on the GPU.</span></li></ol>
<p>This order is the <b>critical rendering path</b>. Fewer blocking resources = faster first paint.</p>` },
  { id: 'reflow', t: 'Reflow, Repaint and the Main Thread',
    b: `<ul><li>Changing size or position (<code>width</code>, <code>top</code>, adding elements) triggers <b>layout (reflow)</b>, the expensive step.</li><li>Changing colour triggers <b>repaint</b> only.</li><li>Changing <code>transform</code> and <code>opacity</code> can skip both: smooth animations.</li><li>JavaScript, layout and paint share <b>one main thread</b>. A 300 ms script freezes clicks and scrolling.</li><li><b>Layout thrashing</b>: reading a size, writing a style, reading again in a loop forces many reflows.</li></ul>`,
    ex: { l: 'js', c: `
// Bad: read/write/read/write causes a reflow each time
items.forEach(el => { el.style.width = el.offsetWidth + 10 + 'px'; });

// Better: read everything, then write everything
const widths = items.map(el => el.offsetWidth);
items.forEach((el, i) => { el.style.width = widths[i] + 10 + 'px'; });` } },
  { id: 'loading', t: 'Loading Resources Efficiently',
    b: `<ul><li><code>defer</code> scripts; <code>async</code> only for independent ones (analytics).</li><li><code>&lt;link rel="preload"&gt;</code> for critical fonts or images; <code>preconnect</code> to an API origin.</li><li>Lazy-load images and routes.</li><li>Compress (gzip/brotli), use HTTP/2, and cache hashed files for a year.</li></ul>` },
  { id: 'cache-storage', t: 'Browser Caching',
    b: `<ul><li><b>HTTP cache</b>: controlled by <code>Cache-Control</code> and <code>ETag</code>.</li><li><b>Memory cache</b> for the current page, <b>disk cache</b> across visits.</li><li><b>Service worker cache</b>: your own programmable cache (next topic).</li><li>Hard reload (Cmd/Ctrl+Shift+R) or DevTools "Disable cache" skips caches while debugging.</li></ul>` },
  { id: 'devtools', t: 'Measuring with DevTools and Lighthouse',
    b: `<ul><li><b>Performance</b> panel: record a load or interaction; long yellow (script) blocks are the problems.</li><li><b>Network</b> panel: waterfall shows what blocked what.</li><li><b>Lighthouse</b>: scores performance, accessibility, best practices and SEO with concrete fixes.</li><li>Test with CPU and network throttling to see what a slower laptop sees.</li></ul>` }
  ]});

  /* =================== PWA =================== */
  T('browser', { id: 'pwa', name: 'PWAs & Service Workers', level: 'int', blurb: 'Installable, offline-capable web apps: manifest, service workers, caching strategies, push.', lessons: [
  { id: 'what', t: 'What a Progressive Web App Is',
    b: `<p>A <b>PWA</b> is a web app that can be installed like a native app, work offline or on bad networks, and receive push notifications.</p>
<ul><li>Needs HTTPS, a <b>web app manifest</b> and a <b>service worker</b>.</li><li>Angular adds it with <code>ng add @angular/pwa</code>.</li></ul>` },
  { id: 'manifest', t: 'The Web App Manifest',
    b: `<p>A JSON file describing the installed app: name, icons, colours, start URL, display mode.</p>`,
    ex: { l: 'json', c: `
{
  "name": "Task Tracker",
  "short_name": "Tasks",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0e7a5f",
  "icons": [{ "src": "icons/192.png", "sizes": "192x192", "type": "image/png" }]
}` } },
  { id: 'sw', t: 'Service Workers',
    b: `<p>A <b>service worker</b> is a script that sits between your app and the network. It can answer requests from a cache, so the app opens offline.</p>
<ul><li>Lifecycle: <b>install</b> (cache files) → <b>activate</b> (clean old caches) → <b>fetch</b> (handle requests).</li><li>A new version waits until old tabs close; show "New version available, reload".</li></ul>`,
    ex: { l: 'js', c: `
// sw.js
const CACHE = 'app-v2';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['/', '/main.js', '/styles.css']))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request))));

// in the app
navigator.serviceWorker.register('/sw.js');` } },
  { id: 'strategies', t: 'Caching Strategies',
    b: `<div class="tw"><table><tr><th>Strategy</th><th>How</th><th>For</th></tr>
<tr><td>Cache first</td><td>Use cache, fall back to network</td><td>App shell, fonts, icons</td></tr>
<tr><td>Network first</td><td>Try network, fall back to cache</td><td>API data that should be fresh</td></tr>
<tr><td>Stale-while-revalidate</td><td>Show cache now, update in background</td><td>Lists that can be slightly old</td></tr>
<tr><td>Network only</td><td>Never cache</td><td>Payments, sensitive data</td></tr></table></div>
<p>Never cache authenticated API responses that another user on the same device could see.</p>` },
  { id: 'push', t: 'Push Notifications and Background Sync',
    b: `<ul><li><b>Push</b>: the server sends a message through the browser's push service; the service worker shows a notification even when the app is closed. Ask permission only after a clear user action.</li><li><b>Background sync</b>: queue a save while offline and send it when the connection returns.</li></ul>` }
  ]});

  /* =================== REAL-TIME =================== */
  T('pwa', { id: 'realtime', name: 'Real-Time Web', level: 'int', blurb: 'Polling, SSE and WebSockets in depth: reconnects, scaling, auth and presence.', lessons: [
  { id: 'choose', t: 'Choosing a Real-Time Technique',
    b: `<div class="tw"><table><tr><th>Technique</th><th>Direction</th><th>Good for</th></tr>
<tr><td>Polling</td><td>Client asks every N seconds</td><td>Simple status checks</td></tr>
<tr><td>Long polling</td><td>Server holds the request until news</td><td>Old environments</td></tr>
<tr><td>SSE</td><td>Server → client stream over HTTP</td><td>Notifications, progress, live feeds</td></tr>
<tr><td>WebSocket</td><td>Both ways, one connection</td><td>Chat, collaboration, games</td></tr></table></div>` },
  { id: 'websocket', t: 'WebSockets in Practice',
    b: `<ul><li>Starts as HTTP, then <b>upgrades</b> to a persistent two-way socket.</li><li>Send JSON messages with a <code>type</code> field.</li><li>Authenticate on connect (cookie or a short-lived token), and check permissions for every subscription.</li><li>Send heartbeats (ping/pong) to detect dead connections.</li></ul>`,
    ex: { l: 'ts', c: `
const ws = new WebSocket('wss://example.com/live');
ws.onopen = () => ws.send(JSON.stringify({ type: 'subscribe', topic: 'case:1042' }));
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.type === 'task.updated') updateTask(msg.task);
};
ws.onclose = () => scheduleReconnect();` } },
  { id: 'reconnect', t: 'Reconnects and Missed Messages',
    b: `<ul><li>Connections drop (laptops sleep, networks change). Reconnect with <b>exponential backoff</b> plus jitter.</li><li>After reconnecting, fetch what you missed: send the last event id (SSE does this with <code>Last-Event-ID</code>) or reload the current state.</li><li>Treat live messages as hints; the API is the source of truth.</li></ul>` },
  { id: 'scaling', t: 'Scaling Real-Time Servers',
    b: `<ul><li>Each open connection uses memory on one server pod.</li><li>With several pods, an event produced on pod A must reach users connected to pod B: fan out through a broker (RabbitMQ fanout exchange, Redis pub/sub).</li><li>Load balancers and proxies need long timeouts and no response buffering for SSE/WebSockets.</li><li>Limit connections per user and per IP.</li></ul>` }
  ]});

  /* =================== NGRX =================== */
  T('realtime', { id: 'ngrx', name: 'NgRx State Management', level: 'adv', blurb: 'SignalStore, classic Store with actions, reducers, selectors and effects, and when to use them.', lessons: [
  { id: 'when', t: 'When You Need a Store',
    b: `<p>Signals in services handle most state. A store library helps when many features share complex state, when you need strict, traceable updates, or time-travel debugging.</p>
<ul><li><b>NgRx SignalStore</b>: light, signal-based, the modern default.</li><li><b>NgRx Store</b> (classic): Redux pattern with actions, reducers, selectors and effects.</li></ul>` },
  { id: 'signal-store', t: 'NgRx SignalStore',
    b: `<p>A SignalStore bundles state, computed values and methods.</p>`,
    ex: { l: 'ts', c: `
export const ListsStore = signalStore(
  { providedIn: 'root' },
  withState({ lists: [] as CustomList[], loading: false, filter: '' }),
  withComputed(({ lists, filter }) => ({
    visible: computed(() => lists().filter(l => l.name.toLowerCase().includes(filter().toLowerCase()))),
  })),
  withMethods((store, api = inject(CustomListApi)) => ({
    setFilter(filter: string) { patchState(store, { filter }); },
    async load(projectId: string) {
      patchState(store, { loading: true });
      const lists = await firstValueFrom(api.load(projectId));
      patchState(store, { lists, loading: false });
    },
  })),
);` } },
  { id: 'classic', t: 'Classic Store: Actions, Reducers, Selectors',
    b: `<ol class="flow"><li><span>A component <b>dispatches an action</b>: "[Lists Page] Opened".</span></li><li><span>A <b>reducer</b> (pure function) returns new state.</span></li><li><span><b>Selectors</b> read and derive slices of state (memoised).</span></li><li><span>Components select state as signals or observables.</span></li></ol>`,
    ex: { l: 'ts', c: `
export const listsActions = createActionGroup({
  source: 'Lists',
  events: { 'Load': props<{ projectId: string }>(), 'Loaded': props<{ lists: CustomList[] }>(), 'Failed': props<{ error: string }>() },
});

export const listsReducer = createReducer(
  { lists: [] as CustomList[], loading: false },
  on(listsActions.load, (s) => ({ ...s, loading: true })),
  on(listsActions.loaded, (s, { lists }) => ({ ...s, lists, loading: false })),
);

export const selectLists = (s: { lists: { lists: CustomList[] } }) => s.lists.lists;` } },
  { id: 'effects', t: 'Effects',
    b: `<p><b>Effects</b> handle side effects: listen for an action, call the API, dispatch success or failure.</p>`,
    ex: { l: 'ts', c: `
export const loadLists = createEffect(
  (actions$ = inject(Actions), api = inject(CustomListApi)) =>
    actions$.pipe(
      ofType(listsActions.load),
      switchMap(({ projectId }) => api.load(projectId).pipe(
        map((lists) => listsActions.loaded({ lists })),
        catchError(() => of(listsActions.failed({ error: 'Could not load lists' }))),
      )),
    ),
  { functional: true },
);` } },
  { id: 'devtools', t: 'DevTools and Good Practice',
    b: `<ul><li>Redux DevTools show every action and state change; you can replay them.</li><li>Keep state normalised (by id), store only serialisable data.</li><li>Don't put everything in the store: local UI state stays in components.</li></ul>` }
  ]});

  /* =================== DESIGN SYSTEMS =================== */
  T('ngrx', { id: 'design-systems', name: 'Design Systems & Storybook', level: 'int', blurb: 'Tokens, component libraries, theming, documentation with Storybook and visual testing.', lessons: [
  { id: 'what', t: 'What a Design System Is',
    b: `<p>A <b>design system</b> is a shared set of <b>design tokens</b>, <b>components</b>, patterns and rules that every screen uses, so the product looks and behaves consistently.</p>
<ul><li>Designers and developers share one vocabulary ("primary button", "space-4").</li><li>Fixes and improvements in one component reach every screen.</li></ul>` },
  { id: 'tokens', t: 'Design Tokens and Theming',
    b: `<ul><li><b>Primitive tokens</b>: raw values (<code>--teal-600</code>).</li><li><b>Semantic tokens</b>: meaning (<code>--text-primary</code>, <code>--surface-raised</code>). Components use these.</li><li><b>Themes</b> (light, dark, brand) swap semantic token values.</li><li>Tokens can be exported from design tools to CSS, TS and mobile formats.</li></ul>` },
  { id: 'components', t: 'Building Library Components',
    b: `<ul><li>Small, clear APIs: inputs with sensible defaults, outputs for events.</li><li>Accessible by default: keyboard, focus, ARIA.</li><li>Composable: content projection for flexible layouts.</li><li>Versioned with semver; breaking changes documented with a migration path.</li></ul>` },
  { id: 'storybook', t: 'Storybook',
    b: `<p><b>Storybook</b> shows each component in isolation with all its states ("stories"): default, disabled, loading, error, long text. It becomes living documentation and a place to review UI without running the whole app.</p>`,
    ex: { l: 'ts', c: `
const meta: Meta<ButtonComponent> = { title: 'UI Kit/Button', component: ButtonComponent };
export default meta;

export const Primary: StoryObj<ButtonComponent> = { args: { variant: 'primary', label: 'Save' } };
export const Disabled: StoryObj<ButtonComponent> = { args: { variant: 'primary', label: 'Save', disabled: true } };` } },
  { id: 'visual-tests', t: 'Visual Regression Testing',
    b: `<p>Take screenshots of components or pages and compare them with approved ones on every change. Unexpected pixel differences fail the check (Chromatic, Playwright screenshots).</p>` }
  ]});

  /* =================== MICRO-FRONTENDS =================== */
  T('design-systems', { id: 'microfrontends', name: 'Micro-Frontends', level: 'adv', blurb: 'Splitting a big frontend by team: module federation, web components, trade-offs.', lessons: [
  { id: 'what', t: 'What Micro-Frontends Are',
    b: `<p>A <b>micro-frontend</b> architecture splits one big web app into parts owned and deployed by different teams, combined in the browser.</p>
<ul><li>Good when many teams step on each other in one frontend.</li><li>Costs: duplicated libraries, version drift, harder shared state and consistent design.</li><li>Most apps are better as one well-structured app with clear feature boundaries.</li></ul>` },
  { id: 'how', t: 'Ways to Combine Them',
    b: `<ul><li><b>Module Federation</b> / Native Federation: load another app's compiled modules at runtime.</li><li><b>Web components</b>: each team ships custom elements.</li><li><b>Route-level split</b>: different paths served by different apps behind one domain.</li><li><b>Iframes</b>: strongest isolation, worst integration.</li></ul>` },
  { id: 'rules', t: 'Rules That Make It Work',
    b: `<ul><li>One shared design system and token set.</li><li>Shared libraries (Angular, RxJS) as singletons with agreed versions.</li><li>Communicate through URLs and small events, not shared global state.</li><li>Each part deploys independently and fails gracefully if another is down.</li></ul>` }
  ]});

  /* =================== VUE & SVELTE =================== */
  T('microfrontends', { id: 'vue-svelte', name: 'Vue & Svelte', level: 'int', blurb: 'Two other popular frameworks: reactivity, components and how they compare with Angular and React.', lessons: [
  { id: 'vue', t: 'Vue Essentials',
    b: `<p><b>Vue</b> uses single-file components (<code>.vue</code>) with a template, script and style. Its <b>Composition API</b> uses <code>ref</code> and <code>computed</code>, very close to Angular signals.</p>`,
    ex: { l: 'html', c: `
<script setup lang="ts">
import { ref, computed } from 'vue';
const tasks = ref([{ id: 1, title: 'Review claim', done: false }]);
const open = computed(() => tasks.value.filter(t => !t.done).length);
const title = ref('');
function add() { tasks.value.push({ id: Date.now(), title: title.value, done: false }); title.value = ''; }
</script>

<template>
  <p>{{ open }} open</p>
  <input v-model="title" @keyup.enter="add">
  <ul><li v-for="t in tasks" :key="t.id"><input type="checkbox" v-model="t.done"> {{ t.title }}</li></ul>
</template>` } },
  { id: 'svelte', t: 'Svelte Essentials',
    b: `<p><b>Svelte</b> is a compiler: components compile to small, direct DOM code with no runtime framework. Reactivity uses "runes" like <code>$state</code> and <code>$derived</code>. SvelteKit is its full-stack framework, like Next.js for React.</p>`,
    ex: { l: 'html', c: `
<script>
  let tasks = $state([{ id: 1, title: 'Review claim', done: false }]);
  let open = $derived(tasks.filter(t => !t.done).length);
</script>

<p>{open} open</p>
{#each tasks as t (t.id)}
  <label><input type="checkbox" bind:checked={t.done}> {t.title}</label>
{/each}` } },
  { id: 'compare', t: 'Angular, React, Vue, Svelte Compared',
    b: `<div class="tw"><table><tr><th></th><th>Angular</th><th>React</th><th>Vue</th><th>Svelte</th></tr>
<tr><td>Type</td><td>Full framework</td><td>UI library</td><td>Progressive framework</td><td>Compiler</td></tr>
<tr><td>Reactivity</td><td>Signals</td><td>State + re-render</td><td>Refs (proxies)</td><td>Compiled runes</td></tr>
<tr><td>Templates</td><td>HTML + @if/@for</td><td>JSX</td><td>HTML + v-directives</td><td>HTML + {#blocks}</td></tr>
<tr><td>Full-stack framework</td><td>Angular SSR</td><td>Next.js</td><td>Nuxt</td><td>SvelteKit</td></tr></table></div>
<p>The ideas transfer: components, props/inputs, derived state, effects with clean-up, routing, lazy loading.</p>` }
  ]});

  /* =================== MOBILE =================== */
  T('vue-svelte', { id: 'mobile', name: 'Mobile Apps', level: 'int', blurb: 'Responsive web, PWAs, Capacitor/Ionic and React Native: picking the right mobile approach.', lessons: [
  { id: 'options', t: 'Four Ways to Reach Mobile Users',
    b: `<div class="tw"><table><tr><th>Approach</th><th>Code</th><th>Feels native</th><th>App stores</th></tr>
<tr><td>Responsive web</td><td>Your web app</td><td>No</td><td>No</td></tr>
<tr><td>PWA</td><td>Your web app + service worker</td><td>Partly</td><td>Limited</td></tr>
<tr><td>Capacitor / Ionic</td><td>Web app inside a native shell, with native plugins</td><td>Mostly</td><td>Yes</td></tr>
<tr><td>React Native / Flutter</td><td>Shared code rendering real native components</td><td>Yes</td><td>Yes</td></tr>
<tr><td>Fully native</td><td>Swift (iOS) and Kotlin (Android)</td><td>Fully</td><td>Yes</td></tr></table></div>` },
  { id: 'capacitor', t: 'Capacitor and Ionic with Angular',
    b: `<p><b>Capacitor</b> wraps an existing Angular (or React/Vue) app in iOS and Android projects and gives JavaScript access to native features: camera, files, push, biometrics. <b>Ionic</b> adds mobile-styled components.</p>`,
    ex: { l: 'bash', c: `
npm install @capacitor/core @capacitor/cli
npx cap init "Task Tracker" com.example.tasktracker --web-dir dist/web/browser
npx cap add android
npm run build && npx cap sync
npx cap open android` } },
  { id: 'react-native', t: 'React Native',
    b: `<p><b>React Native</b> uses React components (<code>View</code>, <code>Text</code>, <code>Pressable</code>) that render real native views. <b>Expo</b> makes setup, builds and updates much easier. Business logic and API clients can be shared with a React web app.</p>`,
    ex: { l: 'tsx', c: `
import { View, Text, Pressable } from 'react-native';
export function TaskRow({ title, done, onToggle }: { title: string; done: boolean; onToggle: () => void }) {
  return (
    <Pressable onPress={onToggle}>
      <View style={{ padding: 12, flexDirection: 'row', gap: 8 }}>
        <Text>{done ? '✓' : '○'}</Text>
        <Text>{title}</Text>
      </View>
    </Pressable>
  );
}` } },
  { id: 'mobile-backend', t: 'Backends for Mobile Apps',
    b: `<ul><li>Old app versions stay installed for months: keep APIs backward compatible and version them.</li><li>Use token-based auth with refresh tokens stored in the device's secure storage.</li><li>Design for flaky networks: retries, offline queues, idempotent writes.</li><li>Push notifications go through Apple/Google push services.</li></ul>` }
  ]});

  /* ---------- overviews / recaps ---------- */
  OR('browser', 'How Browsers Work', { what: `<p>What happens between typing a URL and seeing pixels, and why pages get slow.</p>`, why: `<p>Understanding the pipeline tells you which changes are cheap and which freeze the page.</p>`, life: `<p>A print shop: read the order (HTML), the style guide (CSS), lay out the pages, then print. Changing the layout means redoing everything after it.</p>`, terms: [['DOM / CSSOM', 'Trees built from HTML / CSS.'], ['Layout (reflow)', 'Calculating sizes and positions.'], ['Paint / composite', 'Drawing pixels / combining layers.'], ['Main thread', 'Where JS, layout and paint run.'], ['Critical rendering path', 'Steps before the first paint.']], know: ['The URL-to-pixels pipeline.', 'Reflow vs repaint vs composite.', 'Avoiding layout thrashing.', 'Efficient resource loading.', 'Browser caches.', 'Measuring with DevTools and Lighthouse.'], mistakes: ['Blocking scripts in the head.', 'Animating width/top instead of transform.'], next: `<p><a href="#pwa-overview">PWAs &amp; Service Workers</a>.</p>` });
  OR('pwa', 'PWAs & Service Workers', { what: `<p>Web apps that install, work offline and receive push notifications.</p>`, why: `<p>Users get app-like reliability without an app store, from one web codebase.</p>`, life: `<p>A shop with a stock room behind the counter: when the delivery truck (network) is late, you still serve from stock (cache).</p>`, terms: [['Manifest', 'Describes the installed app.'], ['Service worker', 'A script that intercepts network requests.'], ['Cache first / network first', 'Which source to try first.'], ['Push', 'Server-sent notifications via the browser.']], fits: `<p>Useful for field users with poor connections; not needed for most desk-based admin screens.</p>`, know: ['Manifest and installability.', 'Service worker lifecycle.', 'Caching strategies.', 'Push and background sync.'], mistakes: ['Caching private API data on shared devices.', 'No update prompt, so users run old versions.'], next: `<p><a href="#realtime-overview">Real-Time Web</a>.</p>` });
  OR('realtime', 'Real-Time Web', { what: `<p>Techniques for pushing updates to users the moment something changes.</p>`, why: `<p>Users expect task assignments, chat and progress to appear without refreshing.</p>`, life: `<p>Checking your letterbox every hour (polling) vs a doorbell (SSE) vs a phone call (WebSocket).</p>`, terms: [['Polling', 'Asking repeatedly.'], ['SSE', 'Server-to-client stream.'], ['WebSocket', 'Two-way persistent connection.'], ['Backoff', 'Waiting longer between retries.'], ['Fan-out', 'Delivering one event to many servers.']], know: ['Choosing polling, SSE or WebSockets.', 'Auth and heartbeats.', 'Reconnects and catching up.', 'Scaling with a broker.'], mistakes: ['Treating live messages as the source of truth.', 'Reconnect storms without backoff.'], next: `<p><a href="#ngrx-overview">NgRx</a>.</p>` });
  OR('ngrx', 'NgRx', { what: `<p>State management libraries for Angular: SignalStore and the classic Redux-style Store.</p>`, why: `<p>Large apps with shared, complex state benefit from one predictable, debuggable place for it.</p>`, life: `<p>A bank ledger: every change is a recorded transaction (action), and the balance (state) is computed from them.</p>`, terms: [['Store', 'Holds app state.'], ['Action', 'A described event.'], ['Reducer', 'Pure function: state + action → new state.'], ['Selector', 'Reads derived state.'], ['Effect', 'Handles side effects like API calls.']], know: ['When a store is worth it.', 'SignalStore.', 'Actions, reducers, selectors.', 'Effects with error handling.'], mistakes: ['Putting every bit of UI state in the store.', 'Effects that swallow errors.'], next: `<p><a href="#design-systems-overview">Design Systems</a>.</p>` });
  OR('design-systems', 'Design Systems', { what: `<p>A shared kit of tokens, components and rules for consistent UI.</p>`, why: `<p>Without one, every team reinvents buttons and colours, and the product feels inconsistent.</p>`, life: `<p>Lego: standard bricks in standard colours that fit together in any model.</p>`, terms: [['Design token', 'A named design value.'], ['Component library', 'Reusable UI building blocks.'], ['Storybook', 'Catalogue of components and states.'], ['Visual regression', 'Screenshot comparison tests.']], know: ['Primitive vs semantic tokens.', 'Good component APIs.', 'Storybook stories.', 'Visual regression tests.'], mistakes: ['One-off styles that bypass tokens.', 'Breaking component APIs without a migration path.'], next: `<p><a href="#microfrontends-overview">Micro-Frontends</a>.</p>` });
  OR('microfrontends', 'Micro-Frontends', { what: `<p>Splitting a frontend into independently built and deployed parts.</p>`, why: `<p>Lets many teams ship separately, at the cost of more complexity.</p>`, life: `<p>A food court: separate stalls, one shared seating area and payment system.</p>`, terms: [['Module Federation', 'Load another build\'s modules at runtime.'], ['Shell / host', 'The app that loads the parts.'], ['Remote', 'A part loaded by the shell.']], know: ['When micro-frontends help and hurt.', 'Ways to combine parts.', 'Rules for shared libraries and design.'], mistakes: ['Splitting before team pain exists.', 'Each part shipping its own copy of Angular.'], next: `<p><a href="#vue-svelte-overview">Vue &amp; Svelte</a>.</p>` });
  OR('vue-svelte', 'Vue & Svelte', { what: `<p>Two popular alternatives to Angular and React.</p>`, why: `<p>Recognising other frameworks makes you adaptable and shows which ideas are universal.</p>`, life: `<p>Different car brands: the pedals and wheel are in the same places.</p>`, terms: [['SFC', 'Vue single-file component.'], ['ref / computed', 'Vue reactive values.'], ['Runes', 'Svelte reactive primitives.'], ['Nuxt / SvelteKit', 'Their full-stack frameworks.']], know: ['Vue Composition API basics.', 'Svelte runes basics.', 'How the four frameworks compare.'], mistakes: ['Choosing a framework by hype instead of team and product needs.'], next: `<p><a href="#mobile-overview">Mobile Apps</a>.</p>` });
  OR('mobile', 'Mobile Apps', { what: `<p>Ways to bring your product to phones, from responsive web to fully native apps.</p>`, why: `<p>Field workers and customers often live on their phones.</p>`, life: `<p>Delivering a meal: eat-in (web), takeaway box (PWA), branded delivery van (Capacitor), your own restaurant in their town (native).</p>`, terms: [['Capacitor', 'Native shell for web apps.'], ['React Native', 'React rendering native views.'], ['Expo', 'Tooling for React Native.'], ['Secure storage', 'Device storage for tokens.']], know: ['The mobile approaches and trade-offs.', 'Capacitor with Angular.', 'React Native basics.', 'Backend needs for mobile.'], mistakes: ['Breaking APIs that old app versions still call.', 'Storing tokens in plain storage.'], next: `<p>Back to <a href="#node-overview">Backend</a> or the <a href="#roadmap">Roadmap</a>.</p>` });

  S.browser = [{ t: 'Page freezes when opening a big case', s: 'Opening a case with 3,000 history rows freezes the browser for 4 seconds.', h: ['Performance panel: a long task rendering all rows plus layout thrashing in a resize handler.', 'Paginate or virtual-scroll the history.', 'Batch DOM reads and writes.'] }];
  S.pwa = [{ t: 'Users stuck on an old version', s: 'After a release, some users still see last week\'s app.', h: ['The service worker served cached files.', 'Bump the cache version, and show a "New version available" prompt that reloads.', 'Never cache index.html cache-first.'] }];
  S.realtime = [{ t: 'Notifications reach only some users', s: 'After scaling the gateway to 3 pods, users get only a third of notifications.', h: ['Events were delivered to one pod only.', 'Publish to a fanout exchange so every pod receives every event.', 'Each pod forwards to its own connected users.'] }];
})();

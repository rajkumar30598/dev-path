(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }
  var RH = '<script src="https://cdnjs.cloudflare.com/ajax/libs/react/18.3.1/umd/react.development.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/react-dom/18.3.1/umd/react-dom.development.js"></script>\n<script src="https://cdnjs.cloudflare.com/ajax/libs/babel-standalone/7.23.5/babel.min.js"></script>\n<div id="root"></div>\n<script type="text/babel">\nconst { useState, useReducer, useTransition, useDeferredValue, useMemo } = React;\n';
  var RT = '\nReactDOM.createRoot(document.getElementById("root")).render(<App />);\n</script>';

/* ================================ HTML ================================ */
D.html = (D.html || []).concat([
{ after: 'document', id: 'content-model', t: 'Content Model, Nesting Rules and Void Elements',
  b: `<ul><li>Elements belong to content categories: <b>flow</b> (most things), <b>phrasing</b> (text-level: span, a, strong), <b>interactive</b> (a, button, input).</li><li>Rules browsers enforce: a <code>&lt;p&gt;</code> can't contain a <code>&lt;div&gt;</code> (the parser closes the p early); no interactive element inside a <code>&lt;button&gt;</code> or <code>&lt;a&gt;</code>; list items only inside <code>ul/ol</code>.</li><li><b>Void elements</b> have no closing tag: <code>img, input, br, hr, meta, link, source, track, wbr</code>.</li><li>Without <code>&lt;!doctype html&gt;</code> the browser falls into <b>quirks mode</b> with old, odd layout rules.</li><li>Check pages with the W3C validator or an HTML linter.</li></ul>`,
  ex: { l: 'html', c: `
<!-- Invalid: browser silently "fixes" it, your CSS then targets the wrong structure -->
<p>Summary <div>details</div></p>

<!-- Valid -->
<div><p>Summary</p><div>details</div></div>` }, run: true },
{ after: 'lists-tables', id: 'tables-advanced', t: 'Accessible Data Tables',
  b: `<ul><li><code>&lt;caption&gt;</code> names the table.</li><li><code>&lt;thead&gt;</code>, <code>&lt;tbody&gt;</code>, <code>&lt;tfoot&gt;</code> group rows (sticky headers, printing, styling).</li><li><code>&lt;th scope="col|row"&gt;</code> tells screen readers which cells a header describes.</li><li><code>colspan</code> / <code>rowspan</code> merge cells; complex tables need <code>headers</code> + <code>id</code>.</li><li>Use <code>aria-sort</code> on sortable headers.</li></ul>`,
  ex: { l: 'html', c: `
<table border="1" cellpadding="6">
  <caption>Open tasks by owner</caption>
  <thead><tr><th scope="col">Owner</th><th scope="col" aria-sort="descending">Open</th><th scope="col">Overdue</th></tr></thead>
  <tbody>
    <tr><th scope="row">Asha</th><td>12</td><td>2</td></tr>
    <tr><th scope="row">Ravi</th><td>7</td><td>0</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td>19</td><td>2</td></tr></tfoot>
</table>` }, run: true },
{ after: 'validation', id: 'forms-advanced', t: 'Forms: Advanced Attributes',
  b: `<ul><li><code>autocomplete</code> tokens (<code>email</code>, <code>name</code>, <code>one-time-code</code>, <code>new-password</code>) let browsers and password managers fill fields.</li><li><code>inputmode</code> (numeric, decimal, email) and <code>enterkeyhint</code> (search, send) shape the mobile keyboard.</li><li><code>form="id"</code> links a control outside the form; <code>formaction</code>/<code>formmethod</code> let one button submit differently.</li><li><code>novalidate</code> turns off built-in validation (when JS validates).</li><li><code>readonly</code> fields are submitted; <code>disabled</code> ones are not.</li><li><code>&lt;output&gt;</code> shows calculated results.</li></ul>`,
  ex: { l: 'html', c: `
<form id="f" oninput="total.value = Number(qty.value) * 250">
  <label for="em">Email</label><input id="em" type="email" autocomplete="email">
  <label for="otp">Code</label><input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
  <label for="qty">Quantity</label><input id="qty" type="number" value="1" min="1">
  <p>Total: ₹<output id="total" for="qty">250</output></p>
</form>
<button form="f" type="submit" enterkeyhint="send">Send (outside the form)</button>` }, run: true },
{ after: 'media', id: 'resource-hints', t: 'Scripts, Modules and Resource Hints',
  b: `<ul><li><code>&lt;script type="module"&gt;</code>: ES modules, deferred by default; <code>nomodule</code> for very old browsers.</li><li><code>&lt;script type="importmap"&gt;</code> maps bare names (<code>"lodash"</code>) to URLs without a bundler.</li><li>Resource hints: <code>preconnect</code> (open a connection early), <code>dns-prefetch</code>, <code>preload</code> (this page needs it soon), <code>modulepreload</code>, <code>prefetch</code> (the next page may need it).</li><li><code>&lt;link rel="icon"&gt;</code>, <code>rel="manifest"</code> (PWA), <code>rel="canonical"</code>.</li><li><code>fetchpriority="high"</code> on the hero image speeds up LCP.</li></ul>`,
  ex: { l: 'html', c: `
<link rel="preconnect" href="https://api.example.com">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<script type="importmap">{ "imports": { "dayjs": "https://cdn.jsdelivr.net/npm/dayjs@1.11.13/+esm" } }</script>
<script type="module">import dayjs from 'dayjs'; console.log(dayjs().format('YYYY-MM-DD'));</script>
<img src="hero.webp" fetchpriority="high" alt="Dashboard overview">` } },
{ after: 'native-widgets', id: 'popover-inert', t: 'Popover API, inert and contenteditable',
  b: `<ul><li><code>popover</code> attribute + <code>popovertarget</code>: menus and tooltips with built-in light-dismiss and top-layer stacking, no JS.</li><li><code>inert</code>: makes a section non-interactive and hidden from assistive tech (background behind a custom dialog).</li><li><code>contenteditable</code>: makes any element editable (rich-text editors build on it).</li><li><code>hidden="until-found"</code>: hidden content the browser's find-in-page can reveal.</li></ul>`,
  ex: { l: 'html', c: `
<button popovertarget="menu">Actions ▾</button>
<div id="menu" popover style="padding:8px;border:1px solid #ccc">
  <button>Rename</button><br><button>Delete</button>
</div>

<p contenteditable="true" style="border:1px dashed #aaa;padding:6px">Click and edit this text.</p>

<section inert style="opacity:.5"><button>Can't focus or click me</button></section>` }, run: true },
{ id: 'dnd', t: 'Native Drag and Drop and the Clipboard',
  b: `<ul><li>Mark elements <code>draggable="true"</code>; handle <code>dragstart</code>, <code>dragover</code> (call <code>preventDefault</code> to allow dropping) and <code>drop</code>.</li><li><code>dataTransfer</code> carries data; dropping files gives <code>dataTransfer.files</code>.</li><li>Native DnD isn't keyboard-accessible: always provide a button or menu alternative (or use a library like Angular CDK drag-drop).</li></ul>`,
  ex: { l: 'html', c: `
<ul id="list">
  <li draggable="true">Review claim</li><li draggable="true">Approve payment</li><li draggable="true">Notify customer</li>
</ul>
<script>
  let dragged;
  list.addEventListener('dragstart', e => { dragged = e.target; });
  list.addEventListener('dragover', e => e.preventDefault());
  list.addEventListener('drop', e => {
    e.preventDefault();
    const target = e.target.closest('li');
    if (target && target !== dragged) list.insertBefore(dragged, target);
  });
</script>` }, run: true },
{ after: 'seo', id: 'structured-data', t: 'Structured Data and Meta Tags',
  b: `<ul><li><b>JSON-LD</b> (<code>&lt;script type="application/ld+json"&gt;</code>) describes the page for search engines: organisation, article, product, FAQ, breadcrumbs.</li><li><code>&lt;meta name="robots" content="noindex"&gt;</code> keeps a page out of search.</li><li><code>&lt;meta name="theme-color"&gt;</code> colours the mobile browser bar.</li><li><code>&lt;meta http-equiv="Content-Security-Policy"&gt;</code> (prefer the HTTP header).</li></ul>`,
  ex: { l: 'html', c: `
<script type="application/ld+json">
{ "@context": "https://schema.org", "@type": "SoftwareApplication",
  "name": "Task Tracker", "applicationCategory": "BusinessApplication" }
</script>
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0e7a5f">` } },
{ id: 'i18n-html', t: 'Language, Direction and Internationalisation',
  b: `<ul><li><code>lang</code> on <code>&lt;html&gt;</code> and on any element in another language: screen readers switch pronunciation; hyphenation and quotes adapt.</li><li><code>dir="rtl"</code> for Arabic, Hebrew, Urdu; use logical CSS properties so layouts flip.</li><li><code>&lt;bdi&gt;</code> isolates user-generated text of unknown direction.</li><li><code>&lt;time datetime="2026-12-03"&gt;</code> gives machines a date while showing a friendly one.</li><li>Always <code>&lt;meta charset="utf-8"&gt;</code>.</li></ul>`,
  ex: { l: 'html', c: `
<p lang="hi">नमस्ते</p>
<p dir="rtl" lang="ar">مرحبا بالعالم</p>
<p>Assigned to <bdi>محمد</bdi> on <time datetime="2026-12-03">3 Dec</time></p>` }, run: true },
{ after: '$end', id: 'checklist', t: 'HTML Concept Checklist',
  b: checklist('html', [
    ['Basics', [['What HTML is, the DOM', 'intro', 'Introduction'], ['Page structure, head, meta, scripts', 'document', 'Page Structure'], ['Content model, nesting, void elements, quirks mode', 'content-model', 'Content Model'], ['Headings and text', 'text', 'Text'], ['Elements and attributes', 'elements', 'Elements'], ['Links and anchors', 'links', 'Links'], ['Images, video, audio, iframes', 'media', 'Media'], ['Lists and tables', 'lists-tables', 'Lists & Tables'], ['Forms', 'forms', 'Forms']]],
    ['Intermediate', [['Every form control', 'controls', 'Controls'], ['Built-in validation and submission', 'validation', 'Validation'], ['autocomplete, inputmode, form/formaction, output', 'forms-advanced', 'Forms Advanced'], ['Accessible tables: caption, scope, thead/tfoot', 'tables-advanced', 'Tables Advanced'], ['Semantic HTML', 'semantic', 'Semantic'], ['ARIA and accessibility', 'aria', 'ARIA'], ['Global and data-* attributes', 'attributes', 'Attributes'], ['Special characters and entities', 'entities', 'Entities']]],
    ['Advanced', [['Module scripts, import maps, resource hints', 'resource-hints', 'Resource Hints'], ['details, dialog, progress', 'native-widgets', 'Native Widgets'], ['Popover, inert, contenteditable', 'popover-inert', 'Popover & inert'], ['Native drag and drop', 'dnd', 'Drag & Drop'], ['SEO and social meta', 'seo', 'SEO'], ['JSON-LD and meta tags', 'structured-data', 'Structured Data'], ['lang, dir, bdi, time', 'i18n-html', 'i18n'], ['SVG and Canvas', 'svg-canvas', 'SVG & Canvas'], ['Templates and web components', 'web-components', 'Web Components']]]
  ]) }
]);

/* ================================ CSS ================================ */
D.css = (D.css || []).concat([
{ after: 'pseudo', id: 'selectors-advanced', t: 'Advanced Selectors and Specificity Tricks',
  b: `<ul><li>Attribute selectors: <code>[type="email"]</code>, <code>[href^="https"]</code>, <code>[class*="btn"]</code>, <code>[data-state="open"]</code>.</li><li>Combinators: descendant (space), child <code>&gt;</code>, next sibling <code>+</code>, later siblings <code>~</code>.</li><li><code>:is(a, b)</code> takes the highest specificity of its list; <code>:where(a, b)</code> has <b>zero</b> specificity (great for easy-to-override defaults).</li><li><code>:nth-child(2 of .done)</code>, <code>:nth-last-child</code>, <code>:only-child</code>, <code>:empty</code>.</li><li><code>:focus-within</code>, <code>:placeholder-shown</code>, <code>:user-invalid</code>, <code>:target</code>.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  :where(ul.menu) li { padding: 4px; }          /* easy to override */
  li + li { border-top: 1px solid #ddd; }
  [data-state="done"] { text-decoration: line-through; color: #888; }
  form:focus-within { outline: 2px solid #0e7a5f; padding: 6px; }
  li:nth-child(1 of :not([data-state="done"])) { font-weight: bold; }   /* first open task */
</style>
<ul class="menu"><li data-state="done">Review</li><li>Approve</li><li>Notify</li></ul>
<form><input placeholder="Focus me"></form>` }, run: true },
{ after: 'flexbox', id: 'flex-deep', t: 'Flexbox in Depth',
  b: `<ul><li><code>flex: grow shrink basis</code>. <code>flex: 1</code> = share space equally; <code>flex: 0 0 240px</code> = fixed.</li><li><code>min-width: 0</code> on a flex child lets long text shrink instead of overflowing.</li><li><code>align-self</code> overrides alignment for one item; <code>order</code> changes visual order (not reading/tab order).</li><li><code>align-content</code> spaces wrapped lines; <code>margin-left: auto</code> pushes an item to the far side.</li><li><code>flex-direction: column</code> swaps the axes.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .row { display: flex; gap: 8px; border: 1px dashed #aaa; padding: 8px; }
  .side { flex: 0 0 120px; background: #e8f6f2; }
  .main { flex: 1; min-width: 0; background: #fff4d6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .push { margin-left: auto; }
</style>
<div class="row"><div class="side">Fixed 120px</div><div class="main">Flexible area with a very long title that shrinks nicely</div><button class="push">Save</button></div>` }, run: true },
{ after: 'grid', id: 'grid-deep', t: 'Grid in Depth',
  b: `<ul><li><code>grid-template-areas</code>: name regions and draw the layout in text.</li><li><code>auto-fill</code> keeps empty tracks; <code>auto-fit</code> collapses them so items stretch.</li><li><code>minmax(0, 1fr)</code> stops wide content from blowing out a column.</li><li>Implicit grid: <code>grid-auto-rows</code>, <code>grid-auto-flow: dense</code>.</li><li><b>Subgrid</b>: children align to the parent's tracks (card titles line up across a row).</li><li>Place items with <code>grid-column: 1 / -1</code> (full width) or <code>span 2</code>.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .page { display: grid; gap: 8px; grid-template-columns: 160px minmax(0, 1fr);
          grid-template-areas: "head head" "nav main" "foot foot"; }
  .page > * { background: #eef2f1; padding: 8px; }
  header { grid-area: head; } nav { grid-area: nav; } main { grid-area: main; } footer { grid-area: foot; }
  @media (max-width: 500px) { .page { grid-template-columns: 1fr; grid-template-areas: "head" "main" "nav" "foot"; } }
</style>
<div class="page"><header>Header</header><nav>Nav</nav><main>Main content</main><footer>Footer</footer></div>` }, run: true },
{ after: 'responsive', id: 'media-features', t: 'Media Features and @supports',
  b: `<ul><li>User preferences: <code>prefers-color-scheme</code>, <code>prefers-reduced-motion</code>, <code>prefers-contrast</code>, <code>forced-colors</code> (Windows high contrast).</li><li>Input: <code>(hover: hover)</code> and <code>(pointer: coarse)</code> (touch) to size targets and avoid hover-only UI.</li><li>Range syntax: <code>@media (400px &lt;= width &lt;= 900px)</code>.</li><li><code>@supports (display: grid)</code> applies rules only if the browser supports a feature.</li><li><code>@media print</code>: hide navigation, show URLs, avoid breaking rows across pages.</li></ul>`,
  ex: { l: 'css', c: `
@media (pointer: coarse) { button { min-height: 44px; } }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
@supports (container-type: inline-size) { .card-list { container-type: inline-size; } }
@media print { nav, .toolbar { display: none; } a::after { content: " (" attr(href) ")"; } tr { break-inside: avoid; } }` } },
{ after: 'variables', id: 'custom-props-advanced', t: 'Custom Properties and Colour Functions',
  b: `<ul><li>Custom properties inherit; set them on a component and override per instance.</li><li>Fallback: <code>var(--x, 8px)</code>.</li><li><code>@property</code> registers a typed property (so it can animate).</li><li><code>light-dark(#fff, #111)</code> picks a value by colour scheme; <code>color-mix(in oklch, var(--brand) 20%, white)</code> mixes colours.</li><li>Modern colour spaces (<code>oklch()</code>) give even lightness steps for palettes.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  @property --angle { syntax: '<angle>'; inherits: false; initial-value: 0deg; }
  .spin { width: 60px; height: 60px; border-radius: 50%;
          background: conic-gradient(from var(--angle), #0e7a5f, #c7781a, #0e7a5f);
          animation: rot 3s linear infinite; }
  @keyframes rot { to { --angle: 360deg; } }
  .chip { --chip: #0e7a5f; background: color-mix(in srgb, var(--chip) 15%, white); color: var(--chip); padding: 4px 10px; border-radius: 12px; }
  .chip.warn { --chip: #c7781a; }
</style>
<div class="spin"></div><p><span class="chip">Done</span> <span class="chip warn">Overdue</span></p>` }, run: true },
{ after: 'motion', id: 'scroll-features', t: 'Scroll Snap, Scroll-Driven Animations and Anchors',
  b: `<ul><li><b>Scroll snap</b>: <code>scroll-snap-type: x mandatory</code> + <code>scroll-snap-align: start</code> for carousels.</li><li><code>overscroll-behavior: contain</code> stops scroll chaining from a modal to the page.</li><li><b>Scroll-driven animations</b>: <code>animation-timeline: scroll()</code> or <code>view()</code> ties an animation to scroll position (reading progress bars, reveal effects) with no JS.</li><li><b>Anchor positioning</b> (<code>anchor-name</code>, <code>position-anchor</code>): place tooltips relative to another element in CSS (newer browsers).</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .rail { display: flex; gap: 8px; overflow-x: auto; scroll-snap-type: x mandatory; }
  .rail > div { flex: 0 0 70%; height: 80px; background: #e8f6f2; scroll-snap-align: start; display: grid; place-items: center; }
  .bar { position: sticky; top: 0; height: 4px; background: #0e7a5f; transform-origin: left;
         animation: grow linear; animation-timeline: scroll(); }
  @keyframes grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
</style>
<div class="bar"></div>
<div class="rail"><div>1</div><div>2</div><div>3</div></div>
<div style="height:600px">Scroll the page: the bar grows (in supporting browsers).</div>` }, run: true },
{ id: 'view-transitions', t: 'View Transitions',
  b: `<p>The View Transitions API animates between two states of the page (or two pages) by snapshotting before and after.</p>
<ul><li>Same-page: <code>document.startViewTransition(() =&gt; updateDom())</code>.</li><li>Give elements <code>view-transition-name</code> to morph them between states (a card expanding into a detail page).</li><li>Angular router: <code>withViewTransitions()</code>; Next.js and others have support too.</li></ul>`,
  ex: { l: 'html', c: `
<style> #box { width: 80px; height: 80px; background: #0e7a5f; view-transition-name: box; } #box.big { width: 200px; height: 120px; } </style>
<button onclick="document.startViewTransition ? document.startViewTransition(() => box.classList.toggle('big')) : box.classList.toggle('big')">Toggle</button>
<div id="box"></div>` }, run: true },
{ after: 'cascade', id: 'scope-nesting', t: '@scope, @layer and Nesting in Practice',
  b: `<ul><li><code>@layer reset, tokens, components, utilities;</code> declares layer order once; later layers win regardless of specificity.</li><li><code>@scope (.card) to (.card-body) { … }</code>: styles that apply inside a component but stop at an inner boundary.</li><li>Native nesting with <code>&amp;</code>: <code>.btn { &amp;:hover { … } &amp;.primary { … } }</code>.</li><li>Inheritance helpers: <code>inherit</code>, <code>initial</code>, <code>unset</code>, <code>revert</code>, <code>revert-layer</code>; <code>all: unset</code> resets an element.</li></ul>`,
  ex: { l: 'css', c: `
@layer reset, components, utilities;
@layer components {
  .btn { padding: 8px 14px; &:hover { filter: brightness(.95); } &.primary { background: var(--accent); } }
}
@layer utilities { .p-0 { padding: 0; } }   /* wins over .btn even with lower specificity */
@scope (.card) to (.card-slot) { p { margin: 0; } }` } },
{ after: 'typography', id: 'fonts', t: 'Fonts and Text Rendering',
  b: `<ul><li><code>@font-face</code> with <code>font-display: swap</code> shows fallback text immediately instead of invisible text.</li><li>Preload the one or two fonts used above the fold; subset fonts to the characters you need.</li><li><b>Variable fonts</b>: one file, any weight (<code>font-weight: 100 900</code>).</li><li><code>text-wrap: balance</code> (headings) and <code>pretty</code> (paragraphs); <code>hyphens: auto</code> with a <code>lang</code>.</li><li><code>font-variant-numeric: tabular-nums</code> for aligned numbers in tables.</li><li><code>writing-mode: vertical-rl</code> for vertical text.</li></ul>`,
  ex: { l: 'css', c: `
@font-face {
  font-family: "Inter";
  src: url("/fonts/inter-var.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
h1 { text-wrap: balance; }
td.amount { font-variant-numeric: tabular-nums; text-align: right; }` } },
{ after: 'modern', id: 'css-performance', t: 'CSS Performance',
  b: `<ul><li><code>content-visibility: auto</code> + <code>contain-intrinsic-size</code>: skip rendering off-screen sections (huge win for long pages).</li><li><code>contain: layout paint</code> isolates a component's layout work.</li><li>Animate only <code>transform</code> and <code>opacity</code>; <code>will-change</code> sparingly, just before an animation.</li><li>Avoid huge box-shadows and filters on many elements; avoid layout-triggering properties in animations.</li><li>Remove unused CSS; keep critical CSS small.</li></ul>`,
  ex: { l: 'css', c: `
.history-section { content-visibility: auto; contain-intrinsic-size: auto 600px; }
.widget { contain: layout paint; }
.drawer.opening { will-change: transform; }` } },
{ id: 'a11y-css', t: 'Accessibility in CSS',
  b: `<ul><li>Never remove focus outlines without a replacement: style <code>:focus-visible</code>.</li><li>Colour contrast at least 4.5:1 for body text, 3:1 for large text and UI parts.</li><li><code>@media (forced-colors: active)</code>: respect Windows high-contrast mode; use <code>CanvasText</code>/<code>Highlight</code> system colours.</li><li>Visually-hidden text for screen readers (the <code>.sr-only</code> pattern) instead of <code>display: none</code>.</li><li>Don't put meaningful content in <code>::before</code>/<code>::after</code>; screen readers may skip it.</li><li>Touch targets at least 24×24 px (44 recommended).</li></ul>`,
  ex: { l: 'css', c: `
:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 2px; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
@media (forced-colors: active) { .chip { border: 1px solid CanvasText; } }` } },
{ after: '$end', id: 'checklist', t: 'CSS Concept Checklist',
  b: checklist('css', [
    ['Basics', [['Rules, selectors, declarations', 'intro', 'Introduction'], ['Adding CSS', 'adding', 'Adding CSS'], ['Colours and units', 'units-colors', 'Units & Colours'], ['Typography', 'typography', 'Typography'], ['Fonts, font-display, variable fonts, text-wrap', 'fonts', 'Fonts'], ['Selectors and specificity', 'selectors', 'Selectors'], ['Box model', 'box', 'Box Model'], ['Display and visibility', 'display', 'Display']]],
    ['Intermediate', [['Pseudo-classes and pseudo-elements', 'pseudo', 'Pseudo'], ['Attribute selectors, combinators, :is/:where, nth-child of', 'selectors-advanced', 'Advanced Selectors'], ['Cascade, inheritance, layers', 'cascade', 'Cascade'], ['@layer, @scope, nesting, revert', 'scope-nesting', '@scope & Nesting'], ['Positioning and z-index', 'position', 'Position'], ['Overflow and scrolling', 'overflow', 'Overflow'], ['Flexbox', 'flexbox', 'Flexbox'], ['flex shorthand, min-width:0, order, auto margins', 'flex-deep', 'Flexbox Deep'], ['Grid', 'grid', 'Grid'], ['Areas, auto-fit vs auto-fill, minmax, subgrid', 'grid-deep', 'Grid Deep'], ['Backgrounds, borders, shadows', 'backgrounds', 'Backgrounds'], ['Responsive design', 'responsive', 'Responsive'], ['Media features, @supports, print', 'media-features', 'Media Features']]],
    ['Advanced', [['Transitions, transforms, keyframes', 'motion', 'Motion'], ['Scroll snap, scroll-driven animations, anchors', 'scroll-features', 'Scroll Features'], ['View transitions', 'view-transitions', 'View Transitions'], ['clamp, container queries, aspect-ratio, logical props', 'modern', 'Modern CSS'], ['Custom properties and tokens', 'variables', 'Variables'], ['@property, light-dark, color-mix, oklch', 'custom-props-advanced', 'Custom Props Advanced'], ['BEM, Sass, Tailwind', 'methodology', 'Methodology'], ['CSS in Angular', 'angular-css', 'Angular CSS'], ['Performance: content-visibility, contain', 'css-performance', 'Performance'], ['Accessibility in CSS', 'a11y-css', 'Accessibility']]]
  ]) }
]);

/* ================================ REACT ================================ */
D.react = (D.react || []).concat([
{ after: 'state', id: 'reducer', t: 'useReducer for Complex State',
  b: `<p>When state has several related fields and many ways to change, <code>useReducer</code> keeps all transitions in one pure function (like an NgRx reducer, but local).</p>`,
  ex: { l: 'html', c: RH + 'function reducer(state, action) {\n  switch (action.type) {\n    case "add": return { ...state, tasks: [...state.tasks, { id: Date.now(), title: action.title, done: false }] };\n    case "toggle": return { ...state, tasks: state.tasks.map(t => t.id === action.id ? { ...t, done: !t.done } : t) };\n    case "filter": return { ...state, filter: action.filter };\n    default: return state;\n  }\n}\nfunction App() {\n  const [state, dispatch] = useReducer(reducer, { tasks: [], filter: "all" });\n  const [title, setTitle] = useState("");\n  const shown = state.tasks.filter(t => state.filter === "all" || (state.filter === "open") === !t.done);\n  return (<div>\n    <form onSubmit={e => { e.preventDefault(); if (title) { dispatch({ type: "add", title }); setTitle(""); } }}>\n      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="New task" /> <button>Add</button>\n    </form>\n    {["all", "open", "done"].map(f => <button key={f} onClick={() => dispatch({ type: "filter", filter: f })} disabled={state.filter === f}>{f}</button>)}\n    <ul>{shown.map(t => <li key={t.id} onClick={() => dispatch({ type: "toggle", id: t.id })} style={{ textDecoration: t.done ? "line-through" : "none", cursor: "pointer" }}>{t.title}</li>)}</ul>\n  </div>);\n}' + RT }, run: true },
{ after: 'forms-refs', id: 'refs-portals', t: 'Refs, Portals and useImperativeHandle',
  b: `<ul><li>In React 19, <code>ref</code> is a normal prop on function components; older code wraps components in <code>forwardRef</code>.</li><li><code>useImperativeHandle</code> exposes a small API (<code>focus()</code>, <code>open()</code>) instead of the whole DOM node.</li><li><b>Portals</b> (<code>createPortal(child, document.body)</code>) render modals and tooltips outside the parent's DOM (escaping overflow/z-index) while keeping React events and context.</li><li><code>useId()</code> creates stable ids for label/aria links, safe with server rendering.</li></ul>`,
  ex: { l: 'tsx', c: `
function TextField({ label, ref }: { label: string; ref?: React.Ref<{ focus(): void }> }) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({ focus: () => input.current?.focus() }));
  return (<><label htmlFor={id}>{label}</label><input id={id} ref={input} /></>);
}

function Modal({ children }: { children: React.ReactNode }) {
  return createPortal(<div role="dialog" aria-modal="true" className="modal">{children}</div>, document.body);
}` } },
{ after: 'effects', id: 'effects-edge', t: 'Effects: Edge Cases and useLayoutEffect',
  b: `<ul><li>In development, <b>StrictMode</b> mounts, unmounts and re-mounts components to reveal effects without clean-up. If something runs twice, add clean-up rather than removing StrictMode.</li><li>Stale closures: an effect sees the values from its render; list every value you use in the dependencies (the lint rule helps).</li><li>Race conditions when fetching: ignore or abort outdated responses.</li><li><code>useLayoutEffect</code> runs before the browser paints: measure layout and position tooltips without flicker. Use rarely.</li><li><code>useEffectEvent</code> (newer React) reads latest values inside an effect without re-running it.</li></ul>`,
  ex: { l: 'tsx', c: `
useEffect(() => {
  let ignore = false;
  fetch('/api/tasks?projectId=' + projectId)
    .then(r => r.json())
    .then(data => { if (!ignore) setTasks(data); });   // ignore late, outdated responses
  return () => { ignore = true; };
}, [projectId]);` } },
{ after: 'performance', id: 'concurrent', t: 'Transitions and Deferred Values',
  b: `<ul><li><code>useTransition</code>: mark a state update as non-urgent so typing stays responsive while a heavy list re-renders; <code>isPending</code> shows a hint.</li><li><code>useDeferredValue(value)</code>: render with an older value while the new one is computed in the background.</li><li>Both rely on React's <b>concurrent rendering</b>: rendering can be interrupted and resumed.</li></ul>`,
  ex: { l: 'html', c: RH + 'const items = Array.from({ length: 20000 }, (_, i) => "Task " + i);\nfunction List({ q }) {\n  const shown = useMemo(() => items.filter(t => t.includes(q)).slice(0, 200), [q]);\n  return <ul>{shown.map(t => <li key={t}>{t}</li>)}</ul>;\n}\nfunction App() {\n  const [q, setQ] = useState("");\n  const deferred = useDeferredValue(q);\n  return (<div>\n    <input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter 20,000 tasks" />\n    {q !== deferred && <span> updating…</span>}\n    <List q={deferred} />\n  </div>);\n}' + RT }, run: true },
{ id: 'suspense-errors', t: 'Suspense, lazy and Error Boundaries',
  b: `<ul><li><code>React.lazy(() =&gt; import('./Chart'))</code> + <code>&lt;Suspense fallback={…}&gt;</code> loads components on demand.</li><li>Suspense also shows fallbacks while data loads in frameworks like Next.js.</li><li><b>Error boundaries</b> catch rendering errors in a subtree and show a fallback instead of a blank page. They are class components (or a library like react-error-boundary).</li><li>Error boundaries don't catch errors in event handlers or async code: handle those with try/catch.</li></ul>`,
  ex: { l: 'tsx', c: `
const Chart = lazy(() => import('./Chart'));

class ErrorBoundary extends React.Component<{ fallback: React.ReactNode; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { logError(error); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

<ErrorBoundary fallback={<p>Chart unavailable.</p>}>
  <Suspense fallback={<Spinner />}><Chart /></Suspense>
</ErrorBoundary>` } },
{ id: 'react19', t: 'React 19: Actions, useActionState, useOptimistic, use',
  b: `<ul><li><b>Actions</b>: pass an async function to <code>&lt;form action={…}&gt;</code>; React handles pending state and resets the form.</li><li><code>useActionState(fn, initial)</code> returns state, a wrapped action and <code>isPending</code>.</li><li><code>useFormStatus()</code> (react-dom) lets a submit button know its form is pending.</li><li><code>useOptimistic</code> shows the expected result immediately and rolls back on failure.</li><li><code>use(promise)</code> reads a promise (with Suspense) or a context, even conditionally.</li></ul>`,
  ex: { l: 'tsx', c: `
function AddTask({ addTask }: { addTask: (title: string) => Promise<void> }) {
  const [error, submit, isPending] = useActionState(async (_prev: string | null, form: FormData) => {
    try { await addTask(String(form.get('title'))); return null; }
    catch { return 'Could not save the task.'; }
  }, null);

  return (
    <form action={submit}>
      <input name="title" required />
      <button disabled={isPending}>{isPending ? 'Saving…' : 'Add'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}` } },
{ id: 'patterns', t: 'Component Patterns',
  b: `<ul><li><b>Composition</b> with <code>children</code> and slot props beats deep prop drilling and inheritance.</li><li><b>Compound components</b>: <code>&lt;Tabs&gt;&lt;Tabs.List/&gt;&lt;Tabs.Panel/&gt;&lt;/Tabs&gt;</code> share state via context.</li><li><b>Render props</b> and <b>higher-order components</b>: older ways to share logic, now mostly replaced by custom hooks.</li><li><b>Headless</b> components/hooks (Radix, React Aria, TanStack Table) give behaviour and accessibility; you add styles.</li><li><b>Controlled vs uncontrolled</b> components: support both with <code>value</code> + <code>onChange</code> or <code>defaultValue</code>.</li></ul>` },
{ after: 'data', id: 'state-libs', t: 'State and Data Libraries',
  b: `<div class="tw"><table><tr><th>Library</th><th>For</th></tr>
<tr><td>TanStack Query</td><td>Server state: caching, refetching, mutations, optimistic updates</td></tr>
<tr><td>Zustand</td><td>Small, simple global client state</td></tr>
<tr><td>Redux Toolkit</td><td>Large apps needing strict, traceable updates and DevTools</td></tr>
<tr><td>Jotai / Recoil-style atoms</td><td>Fine-grained shared state</td></tr>
<tr><td>React Hook Form + zod</td><td>Performant forms with schema validation</td></tr></table></div>`,
  ex: { l: 'tsx', c: `
function Tasks({ projectId }: { projectId: string }) {
  const qc = useQueryClient();
  const { data, isPending, error } = useQuery({ queryKey: ['tasks', projectId], queryFn: () => api.tasks(projectId) });
  const add = useMutation({ mutationFn: api.addTask, onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks', projectId] }) });
  if (isPending) return <Spinner />;
  if (error) return <p>Could not load tasks.</p>;
  return <TaskList tasks={data} onAdd={(t) => add.mutate(t)} />;
}` } },
{ id: 'styling', t: 'Styling React Apps',
  b: `<ul><li>CSS Modules (<code>styles.button</code>, scoped class names).</li><li>Tailwind utility classes.</li><li>CSS-in-JS (styled-components, Emotion): co-located styles; runtime versions cost performance and fit poorly with server components.</li><li>Zero-runtime options (vanilla-extract, Panda) compile to plain CSS.</li><li>Use design tokens (CSS variables) whichever you choose.</li></ul>` },
{ after: 'testing', id: 'tools', t: 'React Compiler, DevTools and Profiling',
  b: `<ul><li>The <b>React Compiler</b> adds memoisation automatically at build time, so most manual <code>useMemo</code>/<code>useCallback</code> becomes unnecessary; it expects components to follow the rules of React (pure render, no mutation).</li><li><b>React DevTools</b>: inspect props, state and hooks; the <b>Profiler</b> shows which components re-render and why.</li><li>ESLint plugin for hooks catches dependency mistakes.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'React Concept Checklist',
  b: checklist('react', [
    ['Basics', [['What React is', 'intro', 'Introduction'], ['JSX rules', 'jsx', 'JSX'], ['Components, props, children', 'props', 'Props'], ['useState and immutable updates', 'state', 'State'], ['Events, lists, keys, conditional rendering', 'lists-conditions', 'Lists & Conditions'], ['Forms, controlled inputs, useRef', 'forms-refs', 'Forms & Refs']]],
    ['Intermediate', [['useReducer', 'reducer', 'useReducer'], ['useEffect and clean-up', 'effects', 'Effects'], ['StrictMode, stale closures, races, useLayoutEffect', 'effects-edge', 'Effects Edge Cases'], ['Context', 'context', 'Context'], ['Custom hooks and rules of hooks', 'hooks', 'Hooks'], ['ref as prop, forwardRef, portals, useId, useImperativeHandle', 'refs-portals', 'Refs & Portals'], ['Memoisation and rendering', 'performance', 'Performance'], ['Data fetching and routing', 'data', 'Data'], ['TanStack Query, Zustand, Redux Toolkit, forms', 'state-libs', 'State Libraries'], ['Testing', 'testing', 'Testing']]],
    ['Advanced', [['useTransition, useDeferredValue', 'concurrent', 'Concurrent'], ['lazy, Suspense, error boundaries', 'suspense-errors', 'Suspense & Errors'], ['Actions, useActionState, useOptimistic, use', 'react19', 'React 19'], ['Composition, compound, headless, controlled/uncontrolled', 'patterns', 'Patterns'], ['Styling approaches', 'styling', 'Styling'], ['React Compiler, DevTools, Profiler', 'tools', 'Tools'], ['React vs Angular', 'vs-angular', 'Comparison']]]
  ]) }
]);

/* ================================ NEXT.JS ================================ */
D.nextjs = (D.nextjs || []).concat([
{ after: 'routing', id: 'routing-advanced', t: 'Dynamic, Catch-All, Groups, Parallel and Intercepting Routes',
  b: `<div class="tw"><table><tr><th>Folder</th><th>Matches</th></tr>
<tr><td><code>[id]</code></td><td>One segment: /tasks/7</td></tr>
<tr><td><code>[...slug]</code></td><td>One or more: /docs/a/b/c</td></tr>
<tr><td><code>[[...slug]]</code></td><td>Zero or more (optional catch-all)</td></tr>
<tr><td><code>(group)</code></td><td>Groups routes and layouts without a URL segment</td></tr>
<tr><td><code>_private</code></td><td>Not routable; for components and helpers</td></tr>
<tr><td><code>@panel</code></td><td>Parallel route slot rendered beside the page (dashboards)</td></tr>
<tr><td><code>(.)photo/[id]</code></td><td>Intercepting route: open as a modal while keeping the list behind it</td></tr></table></div>
<p><code>template.tsx</code> is like a layout but re-mounts on every navigation; <code>default.tsx</code> is the fallback for parallel slots.</p>` },
{ after: 'data', id: 'caching-deep', t: 'Caching Layers and Revalidation',
  b: `<ul><li><b>Request memoisation</b>: identical <code>fetch</code> calls in one render are made once.</li><li><b>Data cache</b>: fetched data kept across requests when you opt in (<code>{ next: { revalidate: 60, tags: ['tasks'] } }</code>).</li><li><b>Full route cache</b>: static pages rendered at build time.</li><li><b>Client router cache</b>: visited pages kept in the browser during a session.</li><li><code>revalidatePath('/tasks')</code> and <code>revalidateTag('tasks')</code> refresh after a change; <code>router.refresh()</code> on the client.</li><li>Recent versions add a <code>'use cache'</code> directive with <code>cacheLife</code>/<code>cacheTag</code> for caching functions and components; defaults have changed between versions, so check the docs for yours.</li></ul>`,
  ex: { l: 'ts', c: `
export async function getTasks(projectId: string) {
  const res = await fetch(API + '/tasks?projectId=' + projectId, { next: { revalidate: 60, tags: ['tasks'] } });
  if (!res.ok) throw new Error('Failed to load tasks');
  return res.json();
}

// in a Server Action after saving:
revalidateTag('tasks');` } },
{ id: 'request-apis', t: 'cookies, headers, searchParams and generateStaticParams',
  b: `<ul><li><code>await cookies()</code>, <code>await headers()</code> read the request in server components and actions (this makes the page dynamic).</li><li>Pages receive <code>params</code> and <code>searchParams</code> as promises in recent versions.</li><li><code>generateStaticParams()</code> pre-renders dynamic routes at build time; <code>dynamicParams = false</code> returns 404 for others.</li><li><code>draftMode()</code> previews unpublished CMS content.</li></ul>`,
  ex: { l: 'tsx', c: `
export async function generateStaticParams() {
  const docs = await getDocs();
  return docs.map(d => ({ slug: d.slug }));
}

export default async function Page({ params, searchParams }: {
  params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }>;
}) {
  const { slug } = await params;
  const { tab = 'overview' } = await searchParams;
  const theme = (await cookies()).get('theme')?.value ?? 'light';
  return <Doc slug={slug} tab={tab} theme={theme} />;
}` } },
{ after: 'rendering', id: 'errors-notfound', t: 'Errors, notFound and Loading UI',
  b: `<ul><li><code>error.tsx</code> (a client component) catches errors in its segment and offers <code>reset()</code>.</li><li><code>global-error.tsx</code> catches errors in the root layout.</li><li><code>notFound()</code> renders the nearest <code>not-found.tsx</code>; <code>redirect()</code> and <code>permanentRedirect()</code> navigate from the server.</li><li><code>loading.tsx</code> wraps the segment in Suspense automatically; add your own <code>&lt;Suspense&gt;</code> for finer streaming.</li></ul>`,
  ex: { l: 'tsx', c: `
// app/tasks/[id]/page.tsx
const task = await getTask(id);
if (!task) notFound();

// app/tasks/error.tsx
'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (<div role="alert"><p>Could not load tasks.</p><button onClick={reset}>Try again</button></div>);
}` } },
{ id: 'runtimes', t: 'Node vs Edge Runtime and Partial Prerendering',
  b: `<ul><li>The <b>Node.js runtime</b> (default) supports all Node APIs and libraries.</li><li>The <b>Edge runtime</b> runs close to users with fast start-up but a limited API (no native Node modules, no direct TCP database drivers).</li><li><b>Partial Prerendering</b>: serve a static shell instantly and stream the dynamic parts into Suspense holes in the same response.</li><li>Middleware runs before routes (newer versions call the file <code>proxy.ts</code>).</li></ul>` },
{ after: 'styling-env', id: 'config', t: 'next.config: Redirects, Rewrites, Headers, Images',
  b: `<ul><li><code>redirects()</code>: permanent/temporary URL moves.</li><li><code>rewrites()</code>: serve a path from another place (proxy <code>/api</code> to a backend).</li><li><code>headers()</code>: security headers per path.</li><li><code>images.remotePatterns</code>: allow-list hosts for <code>next/image</code>.</li><li><code>output: 'standalone'</code> for Docker; Turbopack is the fast bundler for dev and build.</li></ul>`,
  ex: { l: 'ts', c: `
// next.config.ts
const config: NextConfig = {
  output: 'standalone',
  images: { remotePatterns: [{ protocol: 'https', hostname: 'files.example.com' }] },
  async rewrites() { return [{ source: '/api/:path*', destination: 'http://api:3000/api/:path*' }]; },
  async headers() { return [{ source: '/:path*', headers: [{ key: 'X-Frame-Options', value: 'DENY' }] }]; },
};
export default config;` } },
{ id: 'i18n-auth', t: 'Internationalisation and Auth Patterns',
  b: `<ul><li><b>i18n</b>: put the locale in the URL (<code>app/[lang]/…</code>), detect it in middleware, load dictionaries on the server (libraries: next-intl).</li><li><b>Auth</b>: Auth.js or your identity provider; check the session in server components, server actions and route handlers, not only in middleware.</li><li>Keep secrets server-only; mark modules <code>import 'server-only'</code> so they can't be bundled for the browser.</li></ul>` },
{ after: 'deploy', id: 'testing-observability', t: 'Testing and Observability',
  b: `<ul><li>Unit-test components with React Testing Library; test server logic as plain functions.</li><li>End-to-end tests with Playwright against <code>next build &amp;&amp; next start</code>.</li><li><code>instrumentation.ts</code> registers OpenTelemetry for traces of server rendering and fetches.</li><li>Watch Core Web Vitals in production (<code>useReportWebVitals</code> or your analytics).</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Next.js Concept Checklist',
  b: checklist('nextjs', [
    ['Basics', [['What Next.js adds to React', 'intro', 'Introduction'], ['app directory structure', 'structure', 'Structure'], ['Pages, layouts, Link, navigation', 'routing', 'Routing'], ['Server vs client components', 'server-client', 'Server vs Client']]],
    ['Intermediate', [['Dynamic, catch-all, groups, parallel, intercepting routes', 'routing-advanced', 'Advanced Routing'], ['Data fetching', 'data', 'Data'], ['Caching layers, revalidatePath/Tag, use cache', 'caching-deep', 'Caching'], ['cookies, headers, params, searchParams, generateStaticParams', 'request-apis', 'Request APIs'], ['SSR, SSG, ISR, CSR, streaming', 'rendering', 'Rendering'], ['error.tsx, notFound, loading', 'errors-notfound', 'Errors'], ['Server Actions', 'server-actions', 'Server Actions'], ['Route handlers', 'route-handlers', 'Route Handlers'], ['Middleware/proxy and auth', 'middleware', 'Middleware']]],
    ['Advanced', [['Node vs Edge runtime, Partial Prerendering', 'runtimes', 'Runtimes'], ['Metadata, images, fonts', 'metadata', 'Metadata'], ['Styling and env vars', 'styling-env', 'Styling & Env'], ['next.config: redirects, rewrites, headers, images', 'config', 'Config'], ['i18n and auth patterns, server-only', 'i18n-auth', 'i18n & Auth'], ['Deploying', 'deploy', 'Deploy'], ['Testing and observability', 'testing-observability', 'Testing'], ['When to choose Next.js', 'when', 'When']]]
  ]) }
]);

/* ================================ RXJS ================================ */
D.rxjs = (D.rxjs || []).concat([
{ after: 'creation', id: 'custom-observable', t: 'new Observable, defer and Teardown',
  b: `<ul><li><code>new Observable(subscriber =&gt; { … return () =&gt; cleanup(); })</code>: wrap any callback API; the returned function runs on unsubscribe.</li><li><code>defer(() =&gt; …)</code>: create the observable lazily at subscribe time (fresh promise per subscriber).</li><li><code>iif(cond, a$, b$)</code>: choose a stream at subscribe time.</li><li>Observables can complete, error, or run forever; know which yours do.</li></ul>`,
  ex: { l: 'ts', c: `
function fromResize(el: Element) {
  return new Observable<DOMRectReadOnly>((subscriber) => {
    const ro = new ResizeObserver(([entry]) => subscriber.next(entry.contentRect));
    ro.observe(el);
    return () => ro.disconnect();                // teardown
  });
}

const fresh$ = defer(() => fetch('/api/tasks').then(r => r.json()));` } },
{ after: 'operators', id: 'filtering-timing', t: 'Filtering and Timing Operators',
  b: `<div class="tw"><table><tr><th>Operator</th><th>Emits</th><th>Use for</th></tr>
<tr><td><code>debounceTime</code></td><td>After a pause</td><td>Search boxes</td></tr>
<tr><td><code>throttleTime</code></td><td>First, then ignores for a period</td><td>Button spam, scroll</td></tr>
<tr><td><code>auditTime</code></td><td>Last value at the end of each period</td><td>Resize, drag positions</td></tr>
<tr><td><code>sampleTime</code></td><td>Latest value every N ms</td><td>Polling a fast stream</td></tr>
<tr><td><code>distinctUntilChanged</code></td><td>Only changes</td><td>Avoid duplicate work</td></tr>
<tr><td><code>take</code>, <code>first</code>, <code>takeWhile</code>, <code>takeUntil</code></td><td>Some values, then complete</td><td>One-off reads, stop signals</td></tr>
<tr><td><code>skip</code>, <code>filter</code>, <code>startWith</code></td><td>Shape the stream</td><td>Initial values</td></tr>
<tr><td><code>timeout</code>, <code>finalize</code></td><td>Error if slow / run on end</td><td>Hide spinners</td></tr></table></div>` },
{ id: 'aggregation', t: 'scan, reduce, buffer, pairwise',
  b: `<ul><li><code>scan</code>: running state over time (like a reducer per event); <code>reduce</code> only emits at completion.</li><li><code>bufferTime(1000)</code> / <code>bufferCount(50)</code>: batch events (send analytics in groups).</li><li><code>pairwise()</code>: previous and current value (detect direction of change).</li><li><code>groupBy</code> splits a stream by key.</li></ul>`,
  ex: { l: 'ts', c: `
const count$ = clicks$.pipe(scan((n) => n + 1, 0));
const batched$ = events$.pipe(bufferTime(2000), filter(b => b.length > 0), concatMap(b => api.sendBatch(b)));
const direction$ = scrollY$.pipe(pairwise(), map(([prev, cur]) => (cur > prev ? 'down' : 'up')), distinctUntilChanged());` } },
{ after: 'combining', id: 'hot-cold', t: 'Hot vs Cold, share vs shareReplay',
  b: `<ul><li><b>Cold</b>: each subscriber triggers its own execution (HTTP call per subscriber).</li><li><b>Hot</b>: producers emit regardless of subscribers (DOM events, WebSocket); late subscribers miss earlier values.</li><li><code>share()</code>: one execution while there are subscribers; restarts after everyone leaves.</li><li><code>shareReplay({ bufferSize: 1, refCount: true })</code>: share and replay the last value to late subscribers. Without <code>refCount: true</code>, the source stays subscribed forever (leak).</li></ul>` },
{ id: 'custom-operators', t: 'Writing Custom Operators',
  b: `<p>An operator is just a function from an observable to an observable. Compose existing operators with <code>pipe()</code> to name a reusable behaviour.</p>`,
  ex: { l: 'ts', c: `
export function retryWithBackoff<T>(max = 3, baseMs = 500) {
  return (source: Observable<T>) => source.pipe(
    retry({ count: max, delay: (_err, attempt) => timer(baseMs * 2 ** (attempt - 1)) }),
  );
}

export const searchTerms = () => (source: Observable<string>) => source.pipe(
  map(q => q.trim()), debounceTime(300), distinctUntilChanged(), filter(q => q.length > 1),
);

query.valueChanges.pipe(searchTerms(), switchMap(q => api.search(q).pipe(retryWithBackoff())));` } },
{ id: 'schedulers', t: 'Schedulers',
  b: `<ul><li>A <b>scheduler</b> controls when work runs: <code>asyncScheduler</code> (setTimeout), <code>asapScheduler</code> (microtask), <code>animationFrameScheduler</code> (before repaint), <code>queueScheduler</code> (synchronous, queued).</li><li>Time operators accept a scheduler argument, which is how tests replace real time.</li><li><code>observeOn</code> / <code>subscribeOn</code> move work to a scheduler.</li></ul>` },
{ after: 'cleanup', id: 'marble-testing', t: 'Marble Testing',
  b: `<p>Marble diagrams describe streams as text: <code>-a-b--c|</code> (each dash is a frame, <code>|</code> completes, <code>#</code> errors). <code>TestScheduler</code> runs time-based operators in virtual time, so tests are instant and exact.</p>`,
  ex: { l: 'ts', c: `
it('debounces search terms', () => {
  const scheduler = new TestScheduler((actual, expected) => expect(actual).toEqual(expected));
  scheduler.run(({ cold, expectObservable }) => {
    const input =  cold('a 100ms b 400ms c 500ms |');
    const output = input.pipe(debounceTime(300));
    expectObservable(output).toBe('401ms b 400ms c 200ms |');
  });
});` } },
{ id: 'pitfalls', t: 'RxJS Pitfalls',
  b: `<ul><li>Nested subscribes: use a flattening operator.</li><li>Wrong flattening operator: <code>switchMap</code> on saves can cancel writes; use <code>concatMap</code>/<code>exhaustMap</code>.</li><li><code>catchError</code> outside the inner observable ends the whole stream.</li><li><code>shareReplay</code> without <code>refCount</code> leaks.</li><li>Subjects used as global mutable state: prefer signals or a store.</li><li>Subscribing in templates and code at the same time: duplicate HTTP calls.</li><li>Forgetting that <code>combineLatest</code> waits for every source to emit once.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'RxJS Concept Checklist',
  b: checklist('rxjs', [
    ['Basics', [['Observables and subscribe', 'observables', 'Observables'], ['Creating observables', 'creation', 'Creation'], ['new Observable, defer, iif, teardown', 'custom-observable', 'Custom Observables'], ['Operators and pipe', 'operators', 'Operators'], ['Cleanup and leaks', 'cleanup', 'Cleanup']]],
    ['Intermediate', [['Filtering and timing operators', 'filtering-timing', 'Filtering & Timing'], ['scan, reduce, buffer, pairwise', 'aggregation', 'Aggregation'], ['Subjects', 'subjects', 'Subjects'], ['switchMap vs concatMap vs mergeMap vs exhaustMap', 'flattening', 'Flattening'], ['combineLatest, forkJoin, merge, withLatestFrom', 'combining', 'Combining'], ['Errors, retry, sharing, signal interop', 'errors-sharing', 'Errors & Sharing']]],
    ['Advanced', [['Hot vs cold, share vs shareReplay', 'hot-cold', 'Hot vs Cold'], ['Custom operators', 'custom-operators', 'Custom Operators'], ['Schedulers', 'schedulers', 'Schedulers'], ['Marble testing', 'marble-testing', 'Marble Testing'], ['Pitfalls', 'pitfalls', 'Pitfalls']]]
  ]) }
]);

})(window.SCHOOL_DEEP);

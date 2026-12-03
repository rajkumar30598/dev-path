window.SCHOOL_DEEP = window.SCHOOL_DEEP || {};
(function (D) {

/* ======================= HTML ======================= */
D.html = [
{ after: 'intro', id: 'document', t: 'Page Structure: doctype, head and body',
  b: `<p>Every HTML page has the same skeleton.</p>
<ul><li><code>&lt;!doctype html&gt;</code>: tells the browser to use modern standards mode.</li><li><code>&lt;html lang="en"&gt;</code>: the root; <code>lang</code> helps screen readers and translation.</li><li><code>&lt;head&gt;</code>: information <i>about</i> the page: title, character set, styles, scripts. Not shown on the page.</li><li><code>&lt;body&gt;</code>: everything the user sees.</li></ul>
<h3>Important head tags</h3><ul><li><code>&lt;meta charset="utf-8"&gt;</code>: supports every language and emoji.</li><li><code>&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;</code>: makes phones use real widths. Without it, mobile layouts break.</li><li><code>&lt;title&gt;</code>: the browser tab text and search result title.</li><li><code>&lt;link rel="stylesheet" href="..."&gt;</code>: loads CSS.</li><li><code>&lt;script src="..." defer&gt;</code>: loads JavaScript after the HTML is parsed. <code>async</code> runs it as soon as it downloads.</li></ul>`,
  ex: { l: 'html', c: `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tasks · Custom lists</title>
  <link rel="stylesheet" href="styles.css">
  <script src="app.js" defer></script>
</head>
<body>
  <h1>Custom lists</h1>
</body>
</html>` } },
{ id: 'text', t: 'Headings and Text',
  b: `<ul><li><b>Headings</b> <code>&lt;h1&gt;</code>…<code>&lt;h6&gt;</code> form an outline. One <code>h1</code> per page; don't skip levels just for size (use CSS for size).</li><li><code>&lt;p&gt;</code> paragraph, <code>&lt;br&gt;</code> line break, <code>&lt;hr&gt;</code> topic change.</li><li><code>&lt;strong&gt;</code> important, <code>&lt;em&gt;</code> emphasis (meaning), versus <code>&lt;b&gt;</code>/<code>&lt;i&gt;</code> (style only).</li><li><code>&lt;blockquote&gt;</code> quotation, <code>&lt;code&gt;</code> inline code, <code>&lt;pre&gt;</code> preformatted text keeps spaces.</li><li><code>&lt;span&gt;</code> inline container and <code>&lt;div&gt;</code> block container have no meaning; use them only for styling hooks.</li></ul>`,
  ex: { l: 'html', c: `
<h1>Release notes</h1>
<h2>Version 26.09</h2>
<p>This release is <strong>required</strong> for all tenants. Read it <em>before</em> upgrading.</p>
<blockquote>Deploy during the maintenance window.</blockquote>
<p>Run <code>npm run dev</code> to start locally.</p>
<pre>
line one
    indented line two
</pre>` }, run: true },
{ after: 'elements', id: 'links', t: 'Links in Depth',
  b: `<ul><li><b>Absolute</b> URL: <code>https://example.com/page</code>. <b>Relative</b>: <code>docs/guide.html</code> or <code>/tasks/lists</code>.</li><li><b>Anchor</b> links jump inside a page: <code>href="#pricing"</code> goes to <code>id="pricing"</code>.</li><li><code>target="_blank"</code> opens a new tab; add <code>rel="noopener"</code> so the new page can't control yours.</li><li><code>mailto:</code> and <code>tel:</code> open email or phone apps.</li><li>Link text should say where it goes ("Read the deploy guide"), never "click here".</li><li>A link <b>navigates</b>; a button <b>does an action</b>.</li></ul>`,
  ex: { l: 'html', c: `
<nav>
  <a href="#install">Jump to install</a> ·
  <a href="https://developer.mozilla.org/" target="_blank" rel="noopener">MDN (new tab)</a> ·
  <a href="mailto:support@example.com">Email support</a>
</nav>
<div style="height:400px"></div>
<h2 id="install">Install</h2>` }, run: true },
{ id: 'media', t: 'Images, Video and Audio',
  b: `<ul><li><code>&lt;img src alt width height&gt;</code>: always set <code>alt</code>; set width and height so the layout doesn't jump.</li><li><code>loading="lazy"</code>: load images only when they are near the screen.</li><li><code>srcset</code> and <code>sizes</code>, or <code>&lt;picture&gt;</code>: let the browser pick a smaller file on phones.</li><li><code>&lt;figure&gt;</code> + <code>&lt;figcaption&gt;</code>: an image with a caption.</li><li><code>&lt;video controls&gt;</code> and <code>&lt;audio controls&gt;</code> with <code>&lt;source&gt;</code> and captions via <code>&lt;track&gt;</code>.</li><li><code>&lt;iframe&gt;</code> embeds another page (maps, videos). Use <code>sandbox</code> and <code>title</code>.</li></ul>`,
  ex: { l: 'html', c: `
<figure>
  <img src="chart-640.png"
       srcset="chart-640.png 640w, chart-1280.png 1280w"
       sizes="(max-width: 700px) 100vw, 640px"
       width="640" height="360" loading="lazy"
       alt="Tasks completed per week, rising from 120 to 310">
  <figcaption>Tasks completed per week</figcaption>
</figure>

<video controls width="480">
  <source src="demo.mp4" type="video/mp4">
  <track kind="captions" src="demo.en.vtt" srclang="en" label="English">
</video>` } },
{ after: 'forms', id: 'controls', t: 'Every Form Control',
  b: `<div class="tw"><table><tr><th>Control</th><th>Use</th></tr>
<tr><td><code>input type="text|email|url|tel|password|search"</code></td><td>Text of a kind; phones show the right keyboard</td></tr>
<tr><td><code>type="number|range"</code></td><td>Numbers, with <code>min max step</code></td></tr>
<tr><td><code>type="date|time|datetime-local"</code></td><td>Native date pickers</td></tr>
<tr><td><code>type="checkbox"</code></td><td>On/off, or many choices</td></tr>
<tr><td><code>type="radio"</code> (same <code>name</code>)</td><td>One choice from a few</td></tr>
<tr><td><code>type="file"</code></td><td>Uploads, with <code>accept</code> and <code>multiple</code></td></tr>
<tr><td><code>&lt;select&gt;</code> + <code>&lt;option&gt;</code></td><td>One choice from many</td></tr>
<tr><td><code>&lt;textarea&gt;</code></td><td>Long text</td></tr>
<tr><td><code>&lt;fieldset&gt;</code> + <code>&lt;legend&gt;</code></td><td>Group related controls with a title</td></tr></table></div>`,
  ex: { l: 'html', c: `
<form>
  <fieldset>
    <legend>Priority</legend>
    <label><input type="radio" name="prio" value="low" checked> Low</label>
    <label><input type="radio" name="prio" value="high"> High</label>
  </fieldset>
  <label for="due">Due date</label>
  <input id="due" type="date">
  <label for="owner">Owner</label>
  <select id="owner"><option>Asha</option><option>Ravi</option></select>
  <label for="notes">Notes</label>
  <textarea id="notes" rows="3"></textarea>
  <label><input type="checkbox" name="notify"> Notify me</label>
  <button>Save</button>
</form>` }, run: true },
{ id: 'validation', t: 'Built-in Validation and Submission',
  b: `<ul><li>Attributes: <code>required</code>, <code>minlength</code>, <code>maxlength</code>, <code>min</code>, <code>max</code>, <code>pattern</code> (a regular expression), <code>type="email"</code>.</li><li>CSS can style <code>:invalid</code> and <code>:user-invalid</code> fields.</li><li>A form's <code>method</code> (GET or POST) and <code>action</code> (URL) send the data; in apps like Angular, JavaScript handles the submit instead.</li><li>Only controls with a <code>name</code> are sent.</li><li>Browser validation is for convenience. The server must validate again.</li></ul>`,
  ex: { l: 'html', c: `
<style> input:user-invalid { border: 2px solid crimson; } </style>
<form onsubmit="event.preventDefault(); out.textContent = 'Valid! code=' + code.value">
  <label for="code">Project code (3 capital letters)</label>
  <input id="code" name="code" required pattern="[A-Z]{3}" title="Three capital letters, like PUL">
  <button>Check</button>
</form>
<p id="out"></p>` }, run: true },
{ after: 'semantic', id: 'aria', t: 'ARIA and Accessibility in Depth',
  b: `<p><b>First rule of ARIA:</b> use a native element if one exists. ARIA only fills gaps.</p>
<ul><li><code>aria-label</code> / <code>aria-labelledby</code>: a name for controls with no visible text (an icon button).</li><li><code>aria-describedby</code>: link a field to its help or error text.</li><li><code>aria-expanded</code>, <code>aria-controls</code>: state of menus and accordions.</li><li><code>aria-live="polite"</code>: announce changes like "Saved".</li><li><code>role="dialog"</code>, <code>aria-modal</code>: custom dialogs (prefer <code>&lt;dialog&gt;</code>).</li><li><code>tabindex="0"</code> makes something focusable; never use positive tabindex.</li><li>Colour contrast at least 4.5:1 for normal text; never show meaning by colour alone.</li><li>Every interactive thing must work with the keyboard and show visible focus.</li></ul>`,
  ex: { l: 'html', c: `
<button type="button" aria-label="Delete list VIP customers">🗑</button>

<label for="email">Email</label>
<input id="email" aria-describedby="email-help email-err" aria-invalid="true">
<p id="email-help">We send task updates here.</p>
<p id="email-err">Enter a valid email address.</p>

<p aria-live="polite" id="status">Saved</p>` }, run: true },
{ id: 'native-widgets', t: 'Native Widgets: details, dialog, progress',
  b: `<ul><li><code>&lt;details&gt;</code> + <code>&lt;summary&gt;</code>: an accordion with no JavaScript.</li><li><code>&lt;dialog&gt;</code>: a real modal with focus trapping; open with <code>showModal()</code>.</li><li><code>&lt;progress&gt;</code> and <code>&lt;meter&gt;</code>: progress and gauges.</li><li><code>&lt;datalist&gt;</code>: suggestions for an input.</li></ul>`,
  ex: { l: 'html', c: `
<details>
  <summary>Advanced settings</summary>
  <p>Retry count, timeout, webhook URL…</p>
</details>

<button onclick="dlg.showModal()">Open dialog</button>
<dialog id="dlg">
  <p>Delete this list?</p>
  <form method="dialog"><button>Cancel</button> <button>Delete</button></form>
</dialog>

<p>Upload: <progress value="70" max="100">70%</progress></p>` }, run: true },
{ id: 'attributes', t: 'Global and data-* Attributes',
  b: `<ul><li>Global attributes work on any element: <code>id</code>, <code>class</code>, <code>style</code>, <code>title</code>, <code>hidden</code>, <code>lang</code>, <code>dir</code>, <code>tabindex</code>, <code>contenteditable</code>.</li><li><code>data-*</code> attributes store your own values on elements: <code>data-task-id="7"</code>. JavaScript reads them as <code>el.dataset.taskId</code>.</li><li><code>data-testid</code> is a common convention for stable test hooks.</li></ul>`,
  ex: { l: 'html', c: `
<ul>
  <li data-task-id="7" data-testid="task-row">Review claim</li>
  <li data-task-id="8" data-testid="task-row">Approve payment</li>
</ul>
<p id="out"></p>
<script>
  document.querySelectorAll('[data-task-id]').forEach(li =>
    li.addEventListener('click', () => out.textContent = 'Clicked task ' + li.dataset.taskId));
</script>` }, run: true },
{ id: 'seo', t: 'SEO and Social Meta Tags',
  b: `<ul><li><code>&lt;title&gt;</code> and <code>&lt;meta name="description"&gt;</code> appear in search results.</li><li>Open Graph tags (<code>og:title</code>, <code>og:image</code>) control link previews in chat apps.</li><li><code>&lt;link rel="canonical"&gt;</code> tells search engines the main URL of duplicated pages.</li><li>Real headings, real links and fast pages matter more than any tag.</li></ul>
<p>Apps behind a login (like an internal business tool) don't need SEO; public marketing sites do. This is a main reason to choose server rendering (see Next.js).</p>`,
  ex: { l: 'html', c: `
<meta name="description" content="Run business processes, tasks and cases in one place.">
<meta property="og:title" content="Task Tracker">
<meta property="og:image" content="https://example.com/og.png">
<link rel="canonical" href="https://example.com/app">` } },
{ id: 'entities', t: 'Special Characters and Entities',
  b: `<p>Some characters have meaning in HTML. To show them as text, use <b>entities</b>:</p>
<div class="tw"><table><tr><th>Write</th><th>Shows</th></tr><tr><td><code>&amp;lt;</code></td><td>&lt;</td></tr><tr><td><code>&amp;gt;</code></td><td>&gt;</td></tr><tr><td><code>&amp;amp;</code></td><td>&amp;</td></tr><tr><td><code>&amp;quot;</code></td><td>"</td></tr><tr><td><code>&amp;nbsp;</code></td><td>a non-breaking space</td></tr></table></div>
<p>This is also why showing user text as HTML is dangerous: a user could type <code>&lt;script&gt;</code>. Frameworks escape text for you; never bypass that with raw HTML.</p>` },
{ id: 'svg-canvas', t: 'SVG and Canvas',
  b: `<ul><li><b>SVG</b>: vector shapes written as tags. Sharp at any size, styleable with CSS. Great for icons, charts and diagrams.</li><li><b>Canvas</b>: a pixel surface you draw on with JavaScript. Great for many moving things (games, heavy charts).</li></ul>`,
  ex: { l: 'html', c: `
<svg width="220" height="80" viewBox="0 0 220 80" role="img" aria-label="Progress 70 percent">
  <rect x="10" y="30" width="200" height="20" rx="10" fill="#e3ebe7"/>
  <rect x="10" y="30" width="140" height="20" rx="10" fill="#0e7a5f"/>
  <text x="110" y="22" text-anchor="middle" font-family="sans-serif" font-size="13">70% done</text>
</svg>
<canvas id="c" width="220" height="80"></canvas>
<script>
  const g = c.getContext('2d');
  g.fillStyle = '#c7781a';
  for (let i = 0; i < 10; i++) g.fillRect(10 + i * 20, 70 - i * 6, 14, i * 6);
</script>` }, run: true },
{ id: 'web-components', t: 'Templates and Web Components',
  b: `<ul><li><code>&lt;template&gt;</code>: HTML that isn't shown until script clones it.</li><li><b>Custom elements</b>: define your own tag, like <code>&lt;task-badge&gt;</code>.</li><li><b>Shadow DOM</b>: styles inside a component don't leak out and outside styles don't leak in.</li><li><code>&lt;slot&gt;</code>: where outside content goes inside the component.</li></ul>
<p>Angular components are a framework version of this idea; Angular can also build real web components (Angular Elements).</p>`,
  ex: { l: 'html', c: `
<task-badge status="done">Review claim</task-badge>
<task-badge status="open">Approve payment</task-badge>
<script>
  class TaskBadge extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: 'open' });
      const done = this.getAttribute('status') === 'done';
      root.innerHTML = '<style>span{padding:2px 8px;border-radius:9px;font:13px sans-serif;background:' +
        (done ? '#dcefe8' : '#fbeedc') + '}</style><span>' + (done ? '✓ ' : '• ') + '<slot></slot></span> ';
    }
  }
  customElements.define('task-badge', TaskBadge);
</script>` }, run: true }
];

/* ======================= CSS ======================= */
D.css = [
{ after: 'intro', id: 'adding', t: 'Three Ways to Add CSS',
  b: `<ul><li><b>External file</b>: <code>&lt;link rel="stylesheet" href="styles.css"&gt;</code>. Best: cached and shared.</li><li><b>Internal</b>: a <code>&lt;style&gt;</code> block in the page.</li><li><b>Inline</b>: <code>style="color:red"</code> on one element. Hard to override and reuse; avoid.</li></ul>
<p>Comments: <code>/* like this */</code>. In Angular, each component has its own styles file.</p>` },
{ id: 'units-colors', t: 'Colours and Units',
  b: `<h3>Colours</h3><ul><li>Names: <code>teal</code>. Hex: <code>#0e7a5f</code>. RGB: <code>rgb(14 122 95)</code>. HSL: <code>hsl(165 79% 27%)</code> (easy to make lighter or darker). Transparency: <code>rgb(0 0 0 / 40%)</code>.</li></ul>
<h3>Units</h3><div class="tw"><table><tr><th>Unit</th><th>Relative to</th><th>Use for</th></tr>
<tr><td><code>px</code></td><td>Screen pixels</td><td>Borders, fine details</td></tr>
<tr><td><code>rem</code></td><td>Root font size</td><td>Font sizes, spacing (respects user settings)</td></tr>
<tr><td><code>em</code></td><td>Parent font size</td><td>Padding that scales with text</td></tr>
<tr><td><code>%</code></td><td>Parent size</td><td>Fluid widths</td></tr>
<tr><td><code>vw</code> / <code>vh</code> / <code>dvh</code></td><td>Viewport</td><td>Full-screen sections</td></tr>
<tr><td><code>ch</code></td><td>Width of "0"</td><td>Readable line length (65ch)</td></tr>
<tr><td><code>fr</code></td><td>Free space in grid</td><td>Grid columns</td></tr></table></div>` },
{ id: 'typography', t: 'Typography',
  b: `<ul><li><code>font-family</code> with a fallback stack: <code>Inter, "Segoe UI", system-ui, sans-serif</code>.</li><li><code>font-size</code>, <code>font-weight</code> (400 normal, 600 semi-bold), <code>line-height</code> (about 1.5 for body text).</li><li><code>letter-spacing</code>, <code>text-transform</code>, <code>text-align</code>, <code>text-decoration</code>.</li><li><code>text-overflow: ellipsis</code> + <code>overflow: hidden</code> + <code>white-space: nowrap</code> = "Long name…".</li><li>Web fonts load via <code>@font-face</code> or a font service.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  body { font-family: Inter, "Segoe UI", system-ui, sans-serif; line-height: 1.55; }
  h1 { font-size: 2rem; font-weight: 700; letter-spacing: -0.01em; }
  .label { text-transform: uppercase; font-size: .75rem; letter-spacing: .08em; color: #56645f; }
  .clip { width: 180px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border: 1px dashed #aaa; }
</style>
<p class="label">Project</p>
<h1>Motor insurance claims</h1>
<p class="clip">A very long task title that will not fit in this box</p>` }, run: true },
{ after: 'box', id: 'display', t: 'Display and Visibility',
  b: `<div class="tw"><table><tr><th>Value</th><th>Behaviour</th></tr>
<tr><td><code>block</code></td><td>Starts on a new line, takes full width (div, p, h1)</td></tr>
<tr><td><code>inline</code></td><td>Flows in text; width/height ignored (span, a)</td></tr>
<tr><td><code>inline-block</code></td><td>Flows in text but accepts width/height</td></tr>
<tr><td><code>flex</code> / <code>grid</code></td><td>Lays out its children</td></tr>
<tr><td><code>none</code></td><td>Removed from layout and screen readers</td></tr></table></div>
<p><code>visibility: hidden</code> hides but keeps the space. <code>opacity: 0</code> is invisible but still clickable.</p>` },
{ id: 'position', t: 'Positioning and z-index',
  b: `<ul><li><code>static</code>: normal flow (default).</li><li><code>relative</code>: nudge from its normal spot; also becomes the reference for absolute children.</li><li><code>absolute</code>: placed relative to the nearest positioned ancestor; removed from flow (badges, tooltips).</li><li><code>fixed</code>: stuck to the screen (floating buttons).</li><li><code>sticky</code>: scrolls, then sticks (table headers).</li></ul>
<p><code>z-index</code> stacks overlapping elements, but only within the same <b>stacking context</b>. Opacity, transforms and some properties create new contexts, which is why a high z-index sometimes "doesn't work".</p>`,
  ex: { l: 'html', c: `
<style>
  .card { position: relative; width: 200px; padding: 16px; background: #eef2f1; margin: 20px; }
  .badge { position: absolute; top: -8px; right: -8px; background: crimson; color: #fff; border-radius: 50%; width: 22px; height: 22px; text-align: center; font: 13px/22px sans-serif; }
  .head { position: sticky; top: 0; background: #0e7a5f; color: #fff; padding: 6px; }
</style>
<div class="card">Inbox<span class="badge">3</span></div>
<div style="height:150px;overflow:auto;border:1px solid #ccc">
  <div class="head">Sticky header</div>
  <p>Row</p><p>Row</p><p>Row</p><p>Row</p><p>Row</p><p>Row</p>
</div>` }, run: true },
{ id: 'overflow', t: 'Overflow and Scrolling',
  b: `<ul><li><code>overflow: visible | hidden | auto | scroll</code> decides what happens when content is bigger than its box.</li><li>Give a wide table a wrapper with <code>overflow-x: auto</code> so only the table scrolls, not the page.</li><li>In flex/grid, a child with long text needs <code>min-width: 0</code> to be allowed to shrink.</li><li><code>scroll-behavior: smooth</code> and <code>scroll-margin-top</code> help anchor links.</li></ul>` },
{ after: 'selectors', id: 'pseudo', t: 'Pseudo-classes and Pseudo-elements',
  b: `<ul><li><b>Pseudo-classes</b> select by state or position: <code>:hover</code>, <code>:focus-visible</code>, <code>:disabled</code>, <code>:checked</code>, <code>:first-child</code>, <code>:nth-child(2n)</code>, <code>:not(.x)</code>, <code>:has(img)</code> (a parent that contains something).</li><li><b>Pseudo-elements</b> style parts or add decoration: <code>::before</code>, <code>::after</code>, <code>::placeholder</code>, <code>::selection</code>.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  li:nth-child(odd) { background: #f0f3f2; }
  li:hover { background: #dcefe8; }
  li.done::before { content: "✓ "; color: green; }
  .card:has(input:checked) { outline: 2px solid #0e7a5f; }
</style>
<ul><li class="done">Review claim</li><li>Approve payment</li><li>Notify customer</li></ul>
<label class="card" style="display:block;padding:8px"><input type="checkbox"> Select this card</label>` }, run: true },
{ id: 'cascade', t: 'Cascade, Inheritance and Layers',
  b: `<p>Which rule wins, in order of priority:</p>
<ol class="flow"><li><span><code>!important</code> (avoid).</span></li><li><span><b>Cascade layers</b> (<code>@layer</code>): later layers win regardless of specificity.</span></li><li><span><b>Specificity</b>: inline &gt; id &gt; class/attribute/pseudo-class &gt; element.</span></li><li><span><b>Order</b>: later rule wins.</span></li></ol>
<p><b>Inheritance</b>: text properties (color, font) pass down to children; box properties (margin, border) don't. <code>inherit</code>, <code>initial</code> and <code>unset</code> control this.</p>` },
{ after: 'flexbox', id: 'backgrounds', t: 'Backgrounds, Borders and Shadows',
  b: `<ul><li><code>background-color</code>, <code>background-image</code> (including <code>linear-gradient()</code>), <code>background-size: cover</code>.</li><li><code>border</code>, <code>border-radius</code>, <code>outline</code> (doesn't take space; used for focus).</li><li><code>box-shadow</code> for depth, <code>text-shadow</code> rarely.</li><li><code>filter</code> (blur, grayscale) and <code>backdrop-filter</code>.</li></ul>` },
{ id: 'motion', t: 'Transitions, Transforms and Animations',
  b: `<ul><li><code>transition: background .2s ease</code>: animate between two states (hover).</li><li><code>transform: translate | scale | rotate</code>: move without affecting layout; very fast.</li><li><code>@keyframes</code> + <code>animation</code>: multi-step animations.</li><li>Respect users who get dizzy: wrap motion in <code>@media (prefers-reduced-motion: no-preference)</code>.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .btn { padding: 8px 16px; background: #0e7a5f; color: #fff; border: 0; border-radius: 6px; transition: transform .15s ease, background .15s; }
  .btn:hover { transform: translateY(-2px); background: #0b6650; }
  @keyframes spin { to { transform: rotate(360deg); } }
  .spinner { width: 24px; height: 24px; border: 3px solid #ddd; border-top-color: #0e7a5f; border-radius: 50%; animation: spin 1s linear infinite; }
</style>
<button class="btn">Hover me</button>
<p><span class="spinner" style="display:inline-block"></span> Loading…</p>` }, run: true },
{ after: 'responsive', id: 'modern', t: 'Modern CSS: clamp, container queries, nesting',
  b: `<ul><li><code>clamp(min, preferred, max)</code>: fluid sizes, e.g. <code>font-size: clamp(1.5rem, 4vw, 2.5rem)</code>.</li><li><code>min()</code>, <code>max()</code>, <code>calc()</code>: maths in CSS.</li><li><b>Container queries</b>: style a component by its own width, not the screen's (<code>container-type: inline-size</code> + <code>@container</code>).</li><li><code>aspect-ratio: 16 / 9</code>: boxes keep their shape.</li><li><b>Logical properties</b>: <code>margin-inline</code>, <code>padding-block</code> work for right-to-left languages.</li><li><b>Native nesting</b>: <code>.card { &amp;:hover { … } }</code>.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .wrap { container-type: inline-size; border: 1px dashed #aaa; resize: horizontal; overflow: auto; width: 420px; }
  .item { display: grid; gap: 8px; padding: 10px; }
  @container (min-width: 380px) { .item { grid-template-columns: 80px 1fr; } }
  .thumb { aspect-ratio: 1; background: #dcefe8; }
  h2 { font-size: clamp(1rem, 4vw, 1.6rem); }
</style>
<div class="wrap"><div class="item"><div class="thumb"></div><div><h2>Drag my corner</h2><p>The layout changes with the box width.</p></div></div></div>` }, run: true },
{ id: 'methodology', t: 'Organising CSS: BEM, Sass and Utility Classes',
  b: `<ul><li><b>BEM</b> naming: <code>.card</code>, <code>.card__title</code>, <code>.card--active</code>. Predictable, low specificity.</li><li><b>Sass/SCSS</b>: a CSS preprocessor with variables, nesting and mixins (much of it is now native CSS).</li><li><b>Utility-first</b> (Tailwind): small classes like <code>flex gap-2 p-4</code> composed in HTML. Fast to build and consistent when backed by design tokens.</li><li><b>Component-scoped CSS</b>: Angular's view encapsulation keeps each component's styles local.</li></ul>` },
{ id: 'angular-css', t: 'CSS in Angular Components',
  b: `<ul><li>Styles in a component apply only to that component (emulated encapsulation adds hidden attributes).</li><li><code>:host</code> styles the component's own element; <code>:host(.active)</code> when it has a class.</li><li>Global styles (resets, tokens, fonts) go in <code>styles.css</code>.</li><li><code>[class.active]="isActive()"</code> and <code>[style.width.px]="w"</code> bind classes and styles from data.</li></ul>`,
  ex: { l: 'css', c: `
:host { display: block; padding: var(--space-4); }
:host(.compact) { padding: var(--space-2); }
.title { font: var(--font-heading); color: var(--text-primary); }` } }
];

/* ======================= JAVASCRIPT ======================= */
D.js = [
{ after: 'variables', id: 'operators', t: 'Operators and Conditions',
  b: `<ul><li>Maths: <code>+ - * / % **</code>. Comparison: <code>=== !== &lt; &gt; &lt;= &gt;=</code>.</li><li>Logic: <code>&amp;&amp;</code> (and), <code>||</code> (or), <code>!</code> (not).</li><li><b>Truthy/falsy</b>: <code>0</code>, <code>""</code>, <code>null</code>, <code>undefined</code>, <code>NaN</code> and <code>false</code> are falsy; everything else is truthy.</li><li><code>??</code> (nullish): use the right side only if the left is null/undefined. <code>count ?? 10</code> keeps 0; <code>count || 10</code> does not.</li><li><code>?.</code> (optional chaining): <code>user?.address?.city</code> returns undefined instead of crashing.</li><li><code>if / else if / else</code>, the ternary <code>cond ? a : b</code>, and <code>switch</code>.</li></ul>`,
  ex: { l: 'js', c: `
const task = { title: "Review", priority: 0, owner: null };

console.log(task.priority || 5);       // 5  (0 is falsy!)
console.log(task.priority ?? 5);       // 0  (only null/undefined replaced)
console.log(task.owner?.name);         // undefined, no crash

const label = task.priority > 2 ? "High" : "Normal";
console.log(label);

switch (task.title) {
  case "Review": console.log("Needs a reviewer"); break;
  default: console.log("Other");
}` }, run: true },
{ id: 'loops', t: 'Loops',
  b: `<ul><li><code>for (let i = 0; i &lt; n; i++)</code>: count-based.</li><li><code>for (const item of array)</code>: each value of an array, string, Map or Set.</li><li><code>for (const key in object)</code>: each key of an object (prefer <code>Object.entries</code>).</li><li><code>while (cond)</code> / <code>do … while</code>.</li><li><code>break</code> stops the loop; <code>continue</code> skips to the next turn.</li><li>For transforming arrays, <code>map</code>/<code>filter</code> are usually clearer than loops.</li></ul>`,
  ex: { l: 'js', c: `
const tasks = ["Review", "Approve", "Notify"];
for (let i = 0; i < tasks.length; i++) console.log(i, tasks[i]);
for (const t of tasks) {
  if (t === "Approve") continue;
  console.log("of:", t);
}
const counts = { open: 3, done: 5 };
for (const [status, n] of Object.entries(counts)) console.log(status, n);
let tries = 0;
while (tries < 3) { tries++; }
console.log("tries", tries);` }, run: true },
{ id: 'strings', t: 'Strings and Template Literals',
  b: `<p>Strings use quotes. <b>Template literals</b> use backticks and can insert values with <code>$&#123;…&#125;</code> and span lines.</p>
<p>Useful methods: <code>length</code>, <code>toUpperCase</code>, <code>trim</code>, <code>includes</code>, <code>startsWith</code>, <code>slice</code>, <code>split</code>, <code>replaceAll</code>, <code>padStart</code>.</p>`,
  ex: { l: 'js', c: `
const name = "  Motor claims  ";
const count = 12;
console.log(\`Project \${name.trim()} has \${count} open tasks\`);
console.log("APP-1234".startsWith("PUL"), "a,b,c".split(","));
console.log("7".padStart(3, "0"));
console.log("review claim".replaceAll(" ", "-"));` }, run: true },
{ id: 'numbers-dates', t: 'Numbers, Math and Dates',
  b: `<ul><li>All numbers are floating point: <code>0.1 + 0.2</code> is 0.30000000000000004. For money, use whole cents or a decimal library.</li><li><code>Number("42")</code>, <code>parseInt</code>, <code>Number.isNaN</code>, <code>toFixed(2)</code>.</li><li><code>Math.round</code>, <code>floor</code>, <code>ceil</code>, <code>min</code>, <code>max</code>, <code>random</code>.</li><li><code>new Date()</code> is a moment in time; store and send dates as ISO strings in UTC (<code>toISOString()</code>).</li><li><code>Intl.NumberFormat</code> and <code>Intl.DateTimeFormat</code> format for any language and currency.</li></ul>`,
  ex: { l: 'js', c: `
console.log(0.1 + 0.2, (0.1 + 0.2).toFixed(2));
console.log(Number("42") + 1, Number.isNaN(Number("abc")));
const now = new Date();
console.log(now.toISOString());
console.log(new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(now));
console.log(new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(125000));` }, run: true },
{ after: 'functions', id: 'scope', t: 'Scope, Hoisting and Closures',
  b: `<ul><li><b>Scope</b>: where a variable is visible. <code>let</code>/<code>const</code> are block-scoped (inside <code>{ }</code>).</li><li><b>Hoisting</b>: function declarations can be called before they appear; <code>let</code>/<code>const</code> can't be used before their line.</li><li><b>Closure</b>: a function remembers the variables from where it was created, even after that outer function finished.</li></ul>
<div class="life"><b>Real-life example</b><p>A backpack. A function packs the variables it needs when it is created and carries them wherever it goes.</p></div>`,
  ex: { l: 'js', c: `
function makeCounter() {
  let count = 0;                 // private
  return () => ++count;          // closure keeps "count"
}
const next = makeCounter();
console.log(next(), next(), next());   // 1 2 3

{
  const inside = "block";
}
console.log(typeof inside);            // "undefined": not visible here` }, run: true },
{ id: 'this', t: 'this, bind and Arrow Functions',
  b: `<ul><li>In a normal function, <code>this</code> is whatever object called it, and can get lost when the function is passed around.</li><li><b>Arrow functions</b> don't have their own <code>this</code>; they use the surrounding one. That's why callbacks in classes use arrows.</li><li><code>fn.bind(obj)</code> fixes <code>this</code>; <code>call</code>/<code>apply</code> call with a given <code>this</code>.</li></ul>`,
  ex: { l: 'js', c: `
class Timer {
  constructor() { this.ticks = 0; }
  startWrong() { setTimeout(function () { console.log("wrong:", this && this.ticks); }, 0); }
  startRight() { setTimeout(() => { this.ticks++; console.log("right:", this.ticks); }, 0); }
}
const t = new Timer();
t.startWrong();
t.startRight();` }, run: true },
{ after: 'arrays-objects', id: 'destructuring', t: 'Destructuring, Spread and Rest',
  b: `<ul><li><b>Destructuring</b> pulls values out: <code>const { id, name } = list</code>, <code>const [first, second] = items</code>.</li><li>Defaults and renaming: <code>const { size = 20, name: title } = opts</code>.</li><li><b>Spread</b> <code>...</code> copies: <code>{ ...task, done: true }</code>, <code>[...a, ...b]</code>.</li><li><b>Rest</b> collects: <code>function log(first, ...others)</code>.</li><li>Spread is a <b>shallow</b> copy: nested objects are still shared. Use <code>structuredClone</code> for deep copies.</li></ul>`,
  ex: { l: 'js', c: `
const task = { id: 7, title: "Review", tags: ["claims"] };
const { id, title: name, priority = "normal" } = task;
console.log(id, name, priority);

const updated = { ...task, done: true };
console.log(updated);

const [first, ...rest] = [10, 20, 30];
console.log(first, rest);

const copy = { ...task };
copy.tags.push("urgent");
console.log(task.tags);   // also changed: shallow copy!` }, run: true },
{ id: 'collections', t: 'Map, Set and Object Helpers',
  b: `<ul><li><b>Set</b>: unique values. <code>new Set(ids).size</code> counts distinct ids.</li><li><b>Map</b>: key-value pairs with any key type and guaranteed order; better than objects for lookups.</li><li><code>Object.keys / values / entries / fromEntries</code> convert objects.</li><li><code>array.some</code>, <code>every</code>, <code>includes</code>, <code>sort</code>, <code>flat</code>, <code>at(-1)</code>, <code>Object.groupBy</code>.</li></ul>`,
  ex: { l: 'js', c: `
const ids = [3, 5, 3, 7, 5];
console.log([...new Set(ids)]);

const byId = new Map([[1, "Asha"], [2, "Ravi"]]);
console.log(byId.get(2), byId.has(3));

const tasks = [{ s: "open" }, { s: "done" }, { s: "open" }];
const counts = tasks.reduce((acc, t) => ({ ...acc, [t.s]: (acc[t.s] || 0) + 1 }), {});
console.log(counts, Object.entries(counts));
console.log([3, 1, 2].sort((a, b) => a - b), [1, 2, 3].at(-1));` }, run: true },
{ id: 'classes', t: 'Classes, Prototypes and Inheritance',
  b: `<ul><li>A <b>class</b> is a blueprint: <code>constructor</code>, methods, getters/setters, <code>static</code> members, and private fields with <code>#</code>.</li><li><code>extends</code> and <code>super</code> build on another class.</li><li>Under the hood, JavaScript uses <b>prototypes</b>: objects that share methods through a chain.</li><li>Prefer composition (objects that use other objects) over deep inheritance trees.</li></ul>`,
  ex: { l: 'js', c: `
class Task {
  #secret = "hidden";
  constructor(title) { this.title = title; this.done = false; }
  complete() { this.done = true; return this; }
  get label() { return (this.done ? "✓ " : "• ") + this.title; }
  static from(json) { return new Task(json.title); }
}
class UrgentTask extends Task {
  get label() { return "!! " + super.label; }
}
console.log(new Task("Review").complete().label);
console.log(new UrgentTask("Pay claim").label);
console.log(Task.from({ title: "From JSON" }).label);` }, run: true },
{ after: 'dom', id: 'events-deep', t: 'Events: Bubbling, Delegation, preventDefault',
  b: `<ul><li>Events <b>bubble</b> from the clicked element up through its parents.</li><li><b>Event delegation</b>: put one listener on a parent and check <code>event.target</code>; works for rows added later.</li><li><code>event.preventDefault()</code>: stop the browser's default (following a link, submitting a form).</li><li><code>event.stopPropagation()</code>: stop bubbling (use rarely).</li><li>Common events: <code>click</code>, <code>input</code>, <code>change</code>, <code>submit</code>, <code>keydown</code>, <code>focus</code>, <code>blur</code>, <code>scroll</code>, <code>resize</code>.</li></ul>`,
  ex: { l: 'html', c: `
<ul id="list"><li data-id="1">Review <button>Delete</button></li><li data-id="2">Approve <button>Delete</button></li></ul>
<a href="https://example.com" id="link">This link won't navigate</a>
<script>
  list.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON') e.target.closest('li').remove();
  });
  link.addEventListener('click', (e) => { e.preventDefault(); link.textContent = 'Default prevented'; });
</script>` }, run: true },
{ id: 'browser-apis', t: 'Useful Browser APIs',
  b: `<ul><li><b>Timers</b>: <code>setTimeout</code>, <code>setInterval</code>, <code>clearTimeout</code>.</li><li><b>Storage</b>: <code>localStorage</code>, <code>sessionStorage</code> (strings only; use JSON).</li><li><b>URL</b>: <code>new URL(location.href).searchParams.get('q')</code>.</li><li><b>Clipboard</b>: <code>navigator.clipboard.writeText()</code>.</li><li><b>IntersectionObserver</b>: know when an element scrolls into view (lazy loading, infinite lists).</li><li><b>ResizeObserver</b>, <b>matchMedia</b> (dark mode, screen size), <b>AbortController</b> (cancel fetch).</li></ul>`,
  ex: { l: 'js', c: `
const url = new URL("https://app.example.com/tasks/lists?projectId=p-42&page=2");
console.log(url.pathname, url.searchParams.get("projectId"));

const controller = new AbortController();
setTimeout(() => controller.abort(), 10);
fetch("https://example.com/slow", { signal: controller.signal })
  .catch(err => console.log("Request cancelled:", err.name));

console.log("Dark mode?", matchMedia("(prefers-color-scheme: dark)").matches);` }, run: true },
{ after: 'async', id: 'promises-deep', t: 'Promise.all, race and Error Handling',
  b: `<ul><li><code>Promise.all([a, b])</code>: run in parallel, fail if any fails.</li><li><code>Promise.allSettled</code>: wait for all and report each result.</li><li><code>Promise.race</code> / <code>any</code>: first to settle / first to succeed (timeouts).</li><li><code>try / catch / finally</code>: <code>finally</code> always runs (hide a spinner).</li><li>Throw <code>Error</code> objects (they carry a stack), not strings.</li><li>Independent awaits in a row are slow; start them together with <code>Promise.all</code>.</li></ul>`,
  ex: { l: 'js', c: `
const wait = (ms, v, fail) => new Promise((ok, no) => setTimeout(() => fail ? no(new Error(v)) : ok(v), ms));

async function main() {
  console.time("parallel");
  const [a, b] = await Promise.all([wait(300, "tasks"), wait(300, "users")]);
  console.timeEnd("parallel");
  console.log(a, b);

  const results = await Promise.allSettled([wait(50, "ok"), wait(50, "boom", true)]);
  console.log(results.map(r => r.status));

  try { await wait(50, "Save failed", true); }
  catch (e) { console.log("Caught:", e.message); }
  finally { console.log("Spinner hidden"); }
}
main();` }, run: true },
{ id: 'event-loop', t: 'The Event Loop in Depth',
  b: `<p>JavaScript runs one thing at a time. Work waits in queues:</p>
<ol class="flow"><li><span>Run the current script to the end.</span></li><li><span>Run <b>all microtasks</b> (promise callbacks, <code>queueMicrotask</code>).</span></li><li><span>Let the browser paint if needed.</span></li><li><span>Run <b>one macrotask</b> (a timer, an event, a network callback), then go back to step 2.</span></li></ol>
<p>A long synchronous task blocks clicks and painting: the page freezes. Split heavy work or move it to a Web Worker.</p>`,
  ex: { l: 'js', c: `
console.log("A script start");
setTimeout(() => console.log("E timeout (macrotask)"), 0);
Promise.resolve().then(() => console.log("C promise (microtask)"));
queueMicrotask(() => console.log("D microtask"));
console.log("B script end");` }, run: true },
{ id: 'generators', t: 'Iterators and Generators',
  b: `<p>An <b>iterator</b> gives values one at a time. A <b>generator</b> (<code>function*</code> with <code>yield</code>) is an easy way to write one. They are lazy: values are produced only when asked, so you can model endless or huge sequences.</p>`,
  ex: { l: 'js', c: `
function* ids(prefix) {
  let n = 1;
  while (true) yield prefix + "-" + n++;
}
const gen = ids("PUL");
console.log(gen.next().value, gen.next().value, gen.next().value);

function* chunks(arr, size) {
  for (let i = 0; i < arr.length; i += size) yield arr.slice(i, i + size);
}
for (const c of chunks([1, 2, 3, 4, 5], 2)) console.log(c);` }, run: true },
{ id: 'regex', t: 'Regular Expressions',
  b: `<p>A <b>regular expression</b> is a pattern for matching text.</p>
<div class="tw"><table><tr><th>Piece</th><th>Means</th></tr><tr><td><code>\\d</code></td><td>a digit</td></tr><tr><td><code>\\w</code></td><td>letter, digit or _</td></tr><tr><td><code>[A-Z]</code></td><td>one capital letter</td></tr><tr><td><code>+ * ? {3}</code></td><td>one or more, zero or more, optional, exactly 3</td></tr><tr><td><code>^ $</code></td><td>start, end</td></tr><tr><td><code>( )</code></td><td>capture a group</td></tr></table></div>
<p>Keep patterns simple: badly written ones can freeze a server on long input.</p>`,
  ex: { l: 'js', c: `
const key = /^(PUL|DFP)-(\\d+)$/;
console.log(key.test("APP-1234"), key.test("app-1"));
const m = "[APP-6026] fix(web): pager".match(/\\[(\\w+-\\d+)\\]/);
console.log(m[1]);
console.log("a1b22c333".replace(/\\d+/g, "#"));` }, run: true },
{ id: 'patterns-fp', t: 'Debounce, Throttle and Immutability',
  b: `<ul><li><b>Debounce</b>: wait until the user stops (search box: run 300 ms after the last keystroke).</li><li><b>Throttle</b>: run at most once per period (scroll handlers).</li><li><b>Immutability</b>: create new objects instead of changing old ones. Change detection and undo become simple and bugs from shared objects disappear.</li><li><b>Pure functions</b>: same input, same output, no side effects. Easy to test.</li></ul>`,
  ex: { l: 'js', c: `
function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}
const search = debounce(q => console.log("Searching for", q), 200);
search("r"); search("re"); search("rev");   // only "rev" runs

const state = { tasks: [{ id: 1, done: false }] };
const next = { ...state, tasks: state.tasks.map(t => t.id === 1 ? { ...t, done: true } : t) };
console.log(state.tasks[0].done, next.tasks[0].done);` }, run: true },
{ after: 'modules', id: 'workers-storage', t: 'Web Workers and Performance Basics',
  b: `<p>A <b>Web Worker</b> runs JavaScript on another thread, so heavy work (parsing a big file, crunching numbers) doesn't freeze the page. It talks to the page with <code>postMessage</code>.</p>
<ul><li>Measure with <code>performance.now()</code> and the DevTools Performance tab.</li><li>Avoid layout thrashing: read sizes, then write styles, not interleaved.</li><li>Use <code>requestAnimationFrame</code> for animations.</li></ul>`,
  ex: { l: 'js', c: `
const code = "onmessage = e => { let s = 0; for (let i = 0; i < e.data; i++) s += i; postMessage(s); }";
const worker = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })));
const t0 = performance.now();
worker.onmessage = e => console.log("Sum:", e.data, "in", Math.round(performance.now() - t0), "ms, page stayed responsive");
worker.postMessage(50000000);
console.log("Worker started");` }, run: true }
];

/* ======================= TYPESCRIPT ======================= */
D.ts = [
{ after: 'types', id: 'inference', t: 'Inference, any, unknown and never',
  b: `<ul><li><b>Inference</b>: <code>const n = 5</code> is already a number; you don't have to write it.</li><li><code>any</code>: turns checking off. Avoid.</li><li><code>unknown</code>: "could be anything, check before use". Use it for data from outside (JSON, errors).</li><li><code>never</code>: a value that can't exist; used to prove a switch handles every case.</li><li><code>void</code>: a function returns nothing useful.</li></ul>`,
  ex: { l: 'ts', c: `
function parse(json: string): unknown { return JSON.parse(json); }

const data = parse('{"id":7}');
// data.id;                  // error: Object is of type 'unknown'
if (typeof data === 'object' && data !== null && 'id' in data) {
  console.log((data as { id: number }).id);
}

try { /* ... */ } catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
}` } },
{ id: 'functions', t: 'Typing Functions',
  b: `<ul><li>Parameter and return types: <code>function total(items: Item[]): number</code>.</li><li>Optional and default parameters: <code>(limit?: number)</code>, <code>(limit = 20)</code>.</li><li>Function types: <code>type Handler = (event: TaskEvent) =&gt; void</code>.</li><li><b>Overloads</b>: several signatures for one function.</li><li>Callbacks can be typed with generics: <code>&lt;T&gt;(items: T[], pick: (t: T) =&gt; string)</code>.</li></ul>`,
  ex: { l: 'ts', c: `
type Handler = (taskId: string) => void;

function page<T>(items: T[], size = 20, offset?: number): T[] {
  const start = offset ?? 0;
  return items.slice(start, start + size);
}

const onOpen: Handler = (id) => console.log('open', id);` } },
{ after: 'unions', id: 'literals-enums', t: 'Literal Types, Enums and as const',
  b: `<ul><li><b>Literal unions</b> <code>'open' | 'done'</code> are usually better than enums: no runtime code, easy to read in JSON.</li><li><code>enum</code> creates a real object at runtime; use if you need to loop over values.</li><li><code>as const</code> makes an object or array read-only with literal types.</li><li><code>satisfies</code> checks a value matches a type without widening it.</li></ul>`,
  ex: { l: 'ts', c: `
const STATUSES = ['open', 'assigned', 'done'] as const;
type Status = (typeof STATUSES)[number];         // 'open' | 'assigned' | 'done'

const colours = {
  open: 'warning',
  assigned: 'info',
  done: 'success',
} satisfies Record<Status, string>;               // error if a status is missing` } },
{ id: 'guards', t: 'Type Guards and Discriminated Unions',
  b: `<p>A <b>discriminated union</b> uses one shared field (like <code>kind</code>) to tell variants apart. TypeScript then knows exactly which fields exist in each branch.</p>
<p>A <b>type guard</b> is a function returning <code>x is Type</code>.</p>`,
  ex: { l: 'ts', c: `
type LoadState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; items: string[] };

function render(s: LoadState): string {
  switch (s.kind) {
    case 'loading': return 'Loading…';
    case 'error': return 'Error: ' + s.message;
    case 'loaded': return s.items.join(', ');
    default: { const never: never = s; return never; }   // compile error if a case is missing
  }
}

function isTask(x: unknown): x is { id: string } {
  return typeof x === 'object' && x !== null && 'id' in x;
}` } },
{ after: 'generics', id: 'utility', t: 'Utility Types',
  b: `<div class="tw"><table><tr><th>Type</th><th>Gives you</th></tr>
<tr><td><code>Partial&lt;T&gt;</code></td><td>All fields optional (update payloads)</td></tr>
<tr><td><code>Required&lt;T&gt;</code></td><td>All fields required</td></tr>
<tr><td><code>Readonly&lt;T&gt;</code></td><td>No field can be changed</td></tr>
<tr><td><code>Pick&lt;T, 'a' | 'b'&gt;</code></td><td>Only some fields</td></tr>
<tr><td><code>Omit&lt;T, 'id'&gt;</code></td><td>All but some fields (create payloads)</td></tr>
<tr><td><code>Record&lt;K, V&gt;</code></td><td>An object with keys K and values V</td></tr>
<tr><td><code>ReturnType&lt;typeof fn&gt;</code></td><td>What a function returns</td></tr>
<tr><td><code>Awaited&lt;P&gt;</code></td><td>What a promise resolves to</td></tr>
<tr><td><code>NonNullable&lt;T&gt;</code></td><td>Removes null and undefined</td></tr></table></div>`,
  ex: { l: 'ts', c: `
interface Task { id: string; title: string; done: boolean; createdAt: string; }

type CreateTask = Omit<Task, 'id' | 'createdAt'>;
type UpdateTask = Partial<Pick<Task, 'title' | 'done'>>;
type TaskIndex = Record<string, Task>;` } },
{ id: 'advanced-types', t: 'keyof, typeof, Mapped and Conditional Types',
  b: `<ul><li><code>keyof T</code>: a union of T's keys.</li><li><code>typeof value</code>: the type of a value.</li><li><code>T[K]</code>: the type of one property (indexed access).</li><li><b>Mapped types</b>: build a type by looping over keys: <code>{ [K in keyof T]: … }</code>.</li><li><b>Conditional types</b>: <code>T extends string ? A : B</code>.</li><li><b>Template literal types</b>: <code>'task.' + Action</code> as a type.</li></ul>`,
  ex: { l: 'ts', c: `
interface Task { id: string; done: boolean; }
type TaskKey = keyof Task;                         // 'id' | 'done'
type Flags<T> = { [K in keyof T]: boolean };       // every field becomes boolean
type Event = \`task.\${'created' | 'deleted'}\`;      // 'task.created' | 'task.deleted'
type Unwrap<T> = T extends Promise<infer U> ? U : T;

function get<T, K extends keyof T>(obj: T, key: K): T[K] { return obj[key]; }` } },
{ after: 'classes', id: 'oop', t: 'Access Modifiers, Abstract Classes and Interfaces',
  b: `<ul><li><code>public</code> (default), <code>private</code>, <code>protected</code>, <code>readonly</code>.</li><li>Constructor shorthand: <code>constructor(private readonly repo: Repo) {}</code> declares and assigns in one go (used everywhere in NestJS).</li><li><code>abstract class</code>: a base that can't be created directly.</li><li><code>implements</code>: a class promises to match an interface.</li></ul>`,
  ex: { l: 'ts', c: `
interface Notifier { send(to: string, text: string): Promise<void>; }

abstract class BaseNotifier implements Notifier {
  constructor(protected readonly from: string) {}
  abstract send(to: string, text: string): Promise<void>;
}

class EmailNotifier extends BaseNotifier {
  async send(to: string, text: string) { console.log(this.from, '→', to, text); }
}` } },
{ after: 'tsconfig', id: 'declarations', t: 'Declaration Files and Modules',
  b: `<ul><li><code>.d.ts</code> files describe types for JavaScript code (libraries publish them).</li><li><code>@types/xyz</code> packages add types for libraries that don't ship them.</li><li><code>declare global</code> adds to global types (for example <code>window.env</code>).</li><li><code>import type { X }</code> imports only a type; it disappears at runtime.</li></ul>`,
  ex: { l: 'ts', c: `
// src/env.d.ts
declare global {
  interface Window { env: { API_URL: string } }
}
export {};

// elsewhere
const api = window.env.API_URL;` } }
];

})(window.SCHOOL_DEEP);

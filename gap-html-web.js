/* gap-html-web.js: lessons that complete html, web, browser, pwa and fe-tooling (round 4 audit, Dec 2026). */
(function (D) {
function add(topic, lessons) { D[topic] = (D[topic] || []).concat(lessons); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function pre(s) { return '<pre><code>' + esc(s) + '</code></pre>'; }
function c(s) { return '<code>' + esc(s) + '</code>'; }
function tbl(head, rows) {
  return '<div class="tw"><table><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr>' +
    rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>'; }).join('') +
    '</table></div>';
}

/* ================================ HTML ================================ */
add('html', [
{ after: 'elements', id: 'syntax-basics', t: 'HTML Syntax Basics: Comments, Whitespace, Case and Boolean Attributes',
  b: `<p>HTML is forgiving. The browser almost never shows an error; it guesses what you meant. That is friendly, but it also means small syntax mistakes turn into strange bugs. This lesson covers the rules that surprise beginners.</p>
<h3>Comments</h3>
${pre(`<!-- Main navigation. Keep in sync with the footer links. -->
<nav>...</nav>`)}
<ul><li>A comment starts with ${c('<!--')} and ends with ${c('-->')}. It is not shown on the page.</li>
<li>Comments are <b>not secret</b>. Anyone can see them with View Source. Never put passwords, internal URLs or TODOs about security in them.</li>
<li>Comments cannot be nested. The first ${c('-->')} ends the comment.</li>
<li>Build tools usually remove comments from production HTML to save bytes.</li></ul>
<h3>Tag and attribute names are case-insensitive</h3>
<p>${c('<DIV CLASS="box">')} and ${c('<div class="box">')} are the same element. Always write lowercase; every style guide and formatter does. <b>Attribute values</b> are a different story: ${c('id')} and ${c('class')} values are case-sensitive, so ${c('class="Box"')} does not match the CSS selector ${c('.box')}.</p>
<h3>Whitespace collapses</h3>
<ul><li>In normal text, any run of spaces, tabs and new lines becomes <b>one space</b>. Pressing Enter in your HTML does not create a new line on the page.</li>
<li>Use ${c('<p>')} for paragraphs, ${c('<br>')} for a real line break inside text (addresses, poems), ${c('<pre>')} or the CSS ${c('white-space')} property to keep spaces.</li>
<li>${c('&nbsp;')} is a space that does not collapse and does not allow a line break ("10&amp;nbsp;kg" never splits).</li>
<li>Whitespace between inline or inline-block elements is a real space. This is why there is a small gap between buttons written on separate lines.</li></ul>
<h3>Quotes and boolean attributes</h3>
<ul><li>Quotes around attribute values are optional when the value has no spaces, but always use double quotes. It avoids bugs when the value changes later.</li>
<li>A <b>boolean attribute</b> is true when it is present, whatever its value. ${c('<button disabled="false">')} is still disabled! To turn it off, remove the attribute.</li>
<li>Some closing tags are optional (${c('</p>')}, ${c('</li>')}) and the parser closes them for you. Write them anyway so the structure is clear.</li>
<li>The slash in ${c('<img />')} is ignored in HTML. ${c('<div />')} is <b>not</b> self-closing: it opens a div that swallows everything after it.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Writing ${c('hidden="false"')} or ${c('required="no"')} and expecting it to switch the feature off.</li><li>Leaving internal notes in comments that ship to production.</li><li>Writing ${c('<span />')} in plain HTML (it only works in JSX and SVG).</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
  <!-- This comment is not shown -->
  <p>These     words      have      many     spaces,
  and a new line, but show as one line.</p>
  <pre>Inside pre,     spaces
     and new lines stay.</pre>
  <p>10&nbsp;kg never splits across lines.</p>
  <button disabled="false">I am still disabled</button>
  <button>I am enabled</button>
</body>
</html>` }, run: true },

{ after: 'text', id: 'text-semantics', t: 'Text-Level Semantics: abbr, dfn, cite, q, kbd, sub, sup and More',
  b: `<p>HTML has many small <b>inline</b> elements that give meaning to a few words inside a paragraph. Screen readers, search engines, translation tools and your future self can all use that meaning. All of these are Baseline widely available (they work in every browser).</p>
${tbl(['Element', 'Meaning', 'Example'], [
  [c('<abbr title>'), 'An abbreviation; ' + c('title') + ' gives the full form', c('<abbr title="HyperText Markup Language">HTML</abbr>')],
  [c('<dfn>'), 'The place where a term is <b>defined</b>', c('A <dfn>bundler</dfn> combines modules into files.')],
  [c('<cite>'), 'The <b>title of a work</b> (book, film, article). Not a person\'s name', c('<cite>Clean Code</cite>')],
  [c('<q>'), 'A short inline quotation; the browser adds quote marks for the page language', c('<q>Ship small, ship often.</q>')],
  [c('<kbd>'), 'Keys the user presses', c('<kbd>Ctrl</kbd> + <kbd>S</kbd>')],
  [c('<samp>'), 'Output from a program', c('<samp>File not found</samp>')],
  [c('<var>'), 'A variable in maths or code', c('<var>x</var> = 2<var>y</var>')],
  [c('<sub>') + ' / ' + c('<sup>'), 'Subscript / superscript with meaning', 'H' + c('<sub>2</sub>') + 'O, E = mc' + c('<sup>2</sup>')],
  [c('<small>'), 'Side comments and fine print (legal text), not "make it smaller"', c('<small>Prices include VAT.</small>')],
  [c('<s>'), 'Something no longer accurate', c('<s>€40</s> €29')],
  [c('<u>'), 'An unarticulated annotation, for example a spelling error mark', c('<u class="spell">teh</u>')],
  [c('<mark>'), 'Highlighted because it is relevant right now (search hits)', c('<mark>invoice</mark>')],
  [c('<data value>'), 'Content with a machine-readable value', c('<data value="sku-881">Blue mug</data>')],
  [c('<wbr>'), 'A place where the browser <b>may</b> break a long word or URL', c('example.com/<wbr>very/<wbr>long/<wbr>path')],
])}
<h3>b and i versus strong and em</h3>
<p>${c('<strong>')} means "important" and ${c('<em>')} means "stress this word" (it can change the meaning of the sentence). ${c('<b>')} and ${c('<i>')} only draw attention without extra importance: ${c('<i>')} for a technical term, a foreign phrase or a ship name; ${c('<b>')} for keywords in a summary. If you only want a visual style, use CSS.</p>
<h3>When to use them</h3>
<ul><li>Documentation and tutorials: ${c('<kbd>')}, ${c('<samp>')}, ${c('<var>')}, ${c('<code>')}.</li>
<li>Price lists: ${c('<s>')} for the old price, ${c('<data>')} for product ids that scripts read.</li>
<li>Scientific text: ${c('<sub>')} and ${c('<sup>')}. Do not use them only to move text up for style (use CSS ${c('vertical-align')}).</li>
<li>Glossaries: ${c('<dfn>')} where the term is explained, often with an ${c('id')} so other pages can link to it.</li></ul>
<div class="life"><b>Real-life example</b><p>A help page writes "Press <b>Ctrl + Shift + R</b>". With ${c('<kbd>')} each key gets a key-cap style from one CSS rule, and screen readers can be configured to announce it as keyboard input.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Relying on the ${c('title')} of ${c('<abbr>')}. Touch and keyboard users never see the tooltip. Write the full form in the text the first time: "Content Security Policy (<abbr>CSP</abbr>)".</li><li>Using ${c('<cite>')} for the name of the person you quote.</li><li>Using ${c('<s>')} for deleted document edits. Use ${c('<del>')} for that (next lesson).</li><li>Using ${c('<small>')} or ${c('<u>')} for looks. Underlined text that is not a link confuses users.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
kbd { border: 1px solid #888; border-bottom-width: 3px; border-radius: 4px; padding: 0 4px; font-size: .9em; }
samp { background: #222; color: #9f9; padding: 0 4px; }
</style></head>
<body>
  <p>A <dfn>service worker</dfn> is a script that sits between your page and the network.</p>
  <p>Save with <kbd>Ctrl</kbd> + <kbd>S</kbd>. If you see <samp>EACCES</samp>, check permissions.</p>
  <p>Water is H<sub>2</sub>O. Area of a circle: &pi;<var>r</var><sup>2</sup>.</p>
  <p>As the book <cite>Refactoring</cite> says, <q>make the change easy, then make the easy change</q>.</p>
  <p>Mug <data value="sku-881">Blue mug</data>: <s>€40</s> €29 <small>(VAT included)</small></p>
  <p>Content Security Policy (<abbr title="Content Security Policy">CSP</abbr>) blocks injected scripts.</p>
  <p style="width:12em;border:1px dashed #999">https://example.com/<wbr>docs/<wbr>getting-started/<wbr>install</p>
</body>
</html>` }, run: true },

{ after: 'text-semantics', id: 'headings-edits', t: 'All Six Heading Levels, hgroup, address, del and ins',
  b: `<p>This lesson covers the remaining "document text" elements: the deeper heading levels, a subtitle group, contact details and tracked edits.</p>
<h3>h1 to h6</h3>
<p>There are six heading levels. Most pages need ${c('<h1>')} to ${c('<h3>')}; long documents (manuals, legal pages, API docs) also use ${c('<h4>')}, ${c('<h5>')} and ${c('<h6>')}. Screen-reader users jump between headings and often filter by level, so the levels must describe the <b>structure</b>, not the size you want. Never skip from ${c('<h2>')} to ${c('<h5>')} because h5 "looks right"; change the size with CSS.</p>
<h3>hgroup: a heading with a subtitle</h3>
${pre(`<hgroup>
  <h1>DevPath</h1>
  <p>Learn web development step by step</p>
</hgroup>`)}
<p>${c('<hgroup>')} groups one heading with one or more ${c('<p>')} elements (subtitle, tagline). The subtitle is <b>not</b> a heading, so it does not create a fake level in the outline. Older articles show ${c('<hgroup>')} with several headings inside; that version was removed from the standard. Use one heading plus paragraphs.</p>
<h3>address: contact information</h3>
<p>${c('<address>')} holds contact details for the nearest ${c('<article>')}, or for the whole page when it is in the page footer: an author's email, a company's phone, a support link. It is <b>not</b> for every postal address in your text (an order's delivery address is just a paragraph).</p>
${pre(`<footer>
  <address>
    Questions? <a href="mailto:help@example.com">help@example.com</a><br>
    Acme Ltd, 1 Main Street, Dublin
  </address>
</footer>`)}
<h3>del and ins: tracked edits</h3>
<p>${c('<del>')} marks text removed from a document and ${c('<ins>')} marks text added. Both accept ${c('datetime')} (when) and ${c('cite')} (a URL that explains why). Browsers show strikethrough and underline by default.</p>
${pre(`<p>Meeting starts at <del datetime="2026-11-30">10:00</del> <ins datetime="2026-11-30">11:00</ins>.</p>`)}
<p>Use ${c('<del>')} for real edits (changelogs, terms of service updates, collaborative docs). Use ${c('<s>')} for "no longer true" (an old price). Many screen readers do not announce ${c('<del>')} and ${c('<ins>')} by default, so if the meaning matters, add visually hidden text such as "deleted:" or use CSS ${c('::before')} content.</p>
<h3>blockquote with cite</h3>
<p>${c('<blockquote cite="https://...">')} is a long quotation. The ${c('cite')} <b>attribute</b> stores the source URL (not visible); a visible source goes in a ${c('<figcaption>')} or ${c('<p>')} next to it, often with a ${c('<cite>')} element for the title of the work.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Choosing heading levels by font size.</li><li>Putting the subtitle in an ${c('<h2>')}, which adds a fake section to the outline.</li><li>Wrapping every address on the site in ${c('<address>')}.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
  <article>
    <hgroup>
      <h1>Release notes</h1>
      <p>Version 4.2, December 2026</p>
    </hgroup>
    <h2>Changes</h2>
    <h3>Billing</h3>
    <h4>Invoices</h4>
    <p>Invoices are due in <del datetime="2026-12-01">30</del> <ins datetime="2026-12-01">14</ins> days.</p>
    <blockquote cite="https://example.com/policy">
      <p>We changed the terms to match the new law.</p>
    </blockquote>
    <footer>
      <address>Written by <a href="mailto:docs@example.com">the docs team</a></address>
    </footer>
  </article>
</body>
</html>` }, run: true },

{ after: 'lists-tables', id: 'lists-in-depth', t: 'Lists in Depth: Nested Lists, ol Options, dl and menu',
  b: `<p>Lists are everywhere: navigation, steps, specs, glossaries. Screen readers announce "list, 5 items", which helps users know what is coming. Here is everything beyond the basic ${c('<ul>')}.</p>
<h3>Nested lists</h3>
<p>A sub-list goes <b>inside</b> an ${c('<li>')}, after the item's text. A ${c('<ul>')} directly inside another ${c('<ul>')} is invalid.</p>
${pre(`<ul>
  <li>Frontend
    <ul>
      <li>HTML</li>
      <li>CSS</li>
    </ul>
  </li>
  <li>Backend</li>
</ul>`)}
<h3>Ordered list options</h3>
${tbl(['Attribute', 'What it does'], [
  [c('start="5"'), 'Start counting at 5 (a list continued after a paragraph).'],
  [c('reversed'), 'Count down: a "top 10" list.'],
  [c('type="a"'), 'Numbering style: 1, a, A, i, I. Use it when the letter is part of the meaning (legal clauses); otherwise use CSS ' + c('list-style-type') + '.'],
  [c('<li value="10">'), 'Set the number of one item; the next items continue from it.'],
])}
<h3>Description lists: dl, dt, dd</h3>
<p>A ${c('<dl>')} is a list of <b>name and value</b> groups: glossaries, product specs, metadata ("Author: ..."), FAQs. ${c('<dt>')} is the term, ${c('<dd>')} the description. One term can have several descriptions, and several terms can share one description. You may wrap each group in a ${c('<div>')} for styling.</p>
${pre(`<dl>
  <div>
    <dt>Weight</dt>
    <dd>1.2 kg</dd>
  </div>
  <div>
    <dt>Colour</dt>
    <dd>Blue</dd>
    <dd>Black</dd>
  </div>
</dl>`)}
<h3>menu</h3>
<p>${c('<menu>')} is a list of <b>commands</b>, like a toolbar of buttons. Browsers treat it exactly like ${c('<ul>')} (role "list"); it only says "these items are actions". It is <b>not</b> an ARIA menu widget with arrow-key navigation. For an app-style menu you still need ARIA and JavaScript, or a popover.</p>
${pre(`<menu>
  <li><button>Copy</button></li>
  <li><button>Share</button></li>
</menu>`)}
<div class="life"><b>Real-life example</b><p>An online shop shows "Specifications" for each product. With a ${c('<dl>')}, screen readers announce each name and value as a pair, and the same CSS grid lays out every product's specs in two neat columns.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Putting the sub-list after the ${c('</li>')} instead of inside it.</li><li>Using a table for two-column name/value data that is really a ${c('<dl>')}.</li><li>Removing bullets with ${c('list-style: none')} and forgetting that Safari then may stop announcing it as a list; add ${c('role="list"')} when list semantics matter.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; }
dl div { display: contents; }
dt { font-weight: bold; }
dd { margin: 0; }
</style></head>
<body>
  <h2>Top 3 frameworks</h2>
  <ol reversed>
    <li>Angular</li><li>Vue</li><li>React</li>
  </ol>
  <h2>Course plan</h2>
  <ol type="I">
    <li>Basics
      <ol type="a"><li>HTML</li><li>CSS</li></ol>
    </li>
    <li>Projects</li>
  </ol>
  <h2>Specifications</h2>
  <dl>
    <div><dt>Weight</dt><dd>1.2 kg</dd></div>
    <div><dt>Battery</dt><dd>10 hours</dd></div>
  </dl>
  <menu><li><button>Copy</button></li><li><button>Share</button></li></menu>
</body>
</html>` }, run: true },

{ after: 'tables-advanced', id: 'table-columns', t: 'Styling Table Columns: colgroup and col',
  b: `<p>Tables are built row by row, so there is no element that holds "all cells of column 3". ${c('<colgroup>')} and ${c('<col>')} fill that gap: they describe columns so you can style or size them in one place.</p>
${pre(`<table>
  <caption>Monthly costs</caption>
  <colgroup>
    <col>                       <!-- column 1: item -->
    <col span="2" class="money"> <!-- columns 2 and 3 -->
  </colgroup>
  <thead>...</thead>
  <tbody>...</tbody>
</table>`)}
<h3>Rules</h3>
<ul><li>${c('<colgroup>')} goes after ${c('<caption>')} and before ${c('<thead>')}.</li>
<li>Each ${c('<col>')} stands for one column, or several with ${c('span')}. ${c('<col>')} is a void element (no closing tag).</li>
<li><b>Only a few CSS properties work on columns</b>: ${c('background')}, ${c('border')} (with ${c('border-collapse: collapse')}), ${c('width')} and ${c('visibility: collapse')}. Text styles like ${c('color')}, ${c('text-align')} or ${c('font-weight')} do <b>not</b> apply, because cells are not children of the column.</li>
<li>For text alignment of a column, use a CSS selector on cells instead: ${c('td:nth-child(2)')} or a class on each cell.</li></ul>
<h3>When it is useful</h3>
<ul><li>Highlighting the column a user is comparing (pricing tables: "Pro" plan column with a tinted background).</li>
<li>Fixed column widths with ${c('table-layout: fixed')}: the browser reads widths from the first row or from ${c('<col>')}, and can lay out huge tables faster.</li>
<li>Hiding a column with ${c('visibility: collapse')} without breaking the layout of other columns (support for this varies; test it).</li></ul>
<div class="life"><b>Real-life example</b><p>A SaaS pricing page has four plan columns. One ${c('<col class="featured">')} tints the whole "Business" column. Without it, every one of 20 rows would need a class on the right cell.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Expecting ${c('col { text-align: right }')} to align numbers.</li><li>Forgetting that ${c('span')} counts columns, so a later ${c('colspan')} in the body can make columns not line up with your ${c('<col>')} list.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
table { border-collapse: collapse; table-layout: fixed; width: 420px; }
td, th { border: 1px solid #999; padding: 4px 8px; }
col.featured { background: #ffe9c2; }
col.plan { width: 90px; }
td:nth-child(n+2) { text-align: center; }
</style></head>
<body>
<table>
  <caption>Plans</caption>
  <colgroup>
    <col>
    <col class="plan" span="2">
    <col class="plan featured">
  </colgroup>
  <thead><tr><th>Feature</th><th>Free</th><th>Pro</th><th>Business</th></tr></thead>
  <tbody>
    <tr><td>Projects</td><td>3</td><td>20</td><td>Unlimited</td></tr>
    <tr><td>SSO</td><td>No</td><td>No</td><td>Yes</td></tr>
  </tbody>
</table>
</body>
</html>` }, run: true },

{ after: 'document', id: 'css-js-in-html', t: 'Adding CSS and JavaScript to a Page, plus base and noscript',
  b: `<p>There are three ways to add CSS and two ways to add JavaScript. Choosing well affects caching, security (Content Security Policy) and maintainability.</p>
<h3>Three ways to add CSS</h3>
${tbl(['Way', 'Code', 'Use it for'], [
  ['<b>External</b> stylesheet', c('<link rel="stylesheet" href="/app.css">'), 'Almost everything. Cached once, shared by all pages.'],
  ['<b>Internal</b> style block', c('<style> .hero { ... } </style>'), 'Small critical CSS inlined in the head to speed up the first paint; single-file demos.'],
  ['<b>Inline</b> style attribute', c('<p style="color: red">'), 'Values set by JavaScript at runtime (a progress width). It beats almost every selector, so it is hard to override.'],
])}
<p>${c('<link>')} accepts ${c('media')}: ${c('<link rel="stylesheet" href="print.css" media="print">')} loads print styles without blocking normal rendering. Stylesheets in the ${c('<head>')} block rendering, which is good: it stops a flash of unstyled content.</p>
<h3>Two ways to add JavaScript</h3>
${pre(`<!-- External: cached, can be deferred -->
<script src="/app.js" defer></script>
<script type="module" src="/main.js"></script>

<!-- Inline: runs immediately, blocks parsing -->
<script>
  document.documentElement.classList.add('js');
</script>`)}
<ul><li>Prefer external files with ${c('defer')} or ${c('type="module"')} in the head. Old advice was "put scripts at the end of body"; ${c('defer')} does the same job and starts the download earlier.</li>
<li>Avoid event-handler attributes like ${c('onclick="..."')}. They mix code into markup and a strict Content Security Policy blocks them. Use ${c('addEventListener')}.</li>
<li>Inline scripts are blocked by a strict CSP unless they carry a ${c('nonce')} that matches the header.</li></ul>
<h3>base: the base URL for every relative link</h3>
${pre(`<head>
  <base href="/app/">
</head>`)}
<p>${c('<base href>')} changes how <b>every</b> relative URL on the page is resolved: links, images, scripts, forms. ${c('<base target="_blank">')} sets the default target of links. Only one ${c('<base>')} is allowed and it must come before any element that uses a URL. Single-page apps use it (Angular's ${c('<base href="/">')}) so deep routes like ${c('/orders/7')} still load ${c('main.js')} from the right folder.</p>
<p>Gotcha: with a base, ${c("<a href='#top'>")} points to ${c('/app/#top')}, which may load another page instead of scrolling.</p>
<h3>noscript</h3>
<p>${c('<noscript>')} content is used only when JavaScript is disabled or blocked. In the ${c('<body>')} it can show a message ("This app needs JavaScript") or a plain link; in the ${c('<head>')} it may only contain ${c('<link>')}, ${c('<style>')} and ${c('<meta>')}. It does <b>not</b> help when your script fails to load or throws an error, because scripting is still enabled.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Large inline ${c('<style>')} blocks copied into every page: no caching.</li><li>A ${c('<base>')} added late in the head, after links already resolved.</li><li>Relying on ${c('<noscript>')} as an error screen for a crashed app.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head>
  <style>
    .note { color: #555; }
    .js .no-js-only { display: none; }
  </style>
  <script>document.documentElement.classList.add('js');</script>
</head>
<body>
  <p class="note">Internal CSS styles this line.</p>
  <p style="color: darkred">Inline CSS styles this line.</p>
  <p class="no-js-only">You only see this when JavaScript is off.</p>
  <noscript><p>JavaScript is disabled. Some features will not work.</p></noscript>
  <button id="b">Click</button>
  <script>
    document.getElementById('b').addEventListener('click', function () {
      this.textContent = 'Clicked (handler added with addEventListener)';
    });
  </script>
</body>
</html>` }, run: true },

{ after: 'semantic', id: 'landmarks-more', t: 'aside and search: Complementary and Search Landmarks',
  b: `<p><b>Landmarks</b> are the big regions of a page. Screen-reader users list them and jump straight to "main", "navigation" or "search", the way sighted users glance at a layout. Two landmark elements are often missed: ${c('<aside>')} and ${c('<search>')}.</p>
<h3>aside</h3>
<p>${c('<aside>')} holds content that is <b>related but not essential</b> to the content around it: a "Related articles" box, a glossary note, a pull quote, a sidebar of filters. At the top level of the page it becomes a <b>complementary</b> landmark. Inside an ${c('<article>')} it means "related to this article".</p>
<p>The test is meaning, not position. A sidebar that holds the main navigation is a ${c('<nav>')}, not an ${c('<aside>')}. An ad block that sits in the middle of an article is still an ${c('<aside>')}.</p>
<h3>search</h3>
${pre(`<search>
  <form action="/search">
    <label for="q">Search products</label>
    <input id="q" name="q" type="search">
    <button>Search</button>
  </form>
</search>`)}
<p>${c('<search>')} wraps a search or filter form and gives it the <b>search</b> landmark role. Before it existed you wrote ${c('<form role="search">')} or ${c('<div role="search">')}; ${c('<search>')} does the same with plain HTML. It is Baseline since late 2023 and widely available since 2026. In an old browser it simply acts like a ${c('<div>')}, so it is safe to use today.</p>
<p>Use it for site search and for filter panels ("Filter orders by status"). Do <b>not</b> wrap the search <i>results</i> in it; results belong in ${c('<main>')} or a ${c('<section>')}.</p>
<h3>Landmark map</h3>
${tbl(['Element', 'Landmark role', 'Note'], [
  [c('<header>'), 'banner', 'Only when it is the page header, not inside article/section'],
  [c('<nav>'), 'navigation', 'Label several navs: ' + c('aria-label="Breadcrumb"')],
  [c('<main>'), 'main', 'One visible main per page'],
  [c('<aside>'), 'complementary', 'Related, not essential'],
  [c('<search>'), 'search', 'Search and filter forms'],
  [c('<footer>'), 'contentinfo', 'Only the page footer'],
  [c('<section aria-label="...">'), 'region', 'Only when it has an accessible name'],
  [c('<form aria-label="...">'), 'form', 'Only when it has an accessible name'],
])}
<div class="mistake"><b>Common mistakes</b><ul><li>Using ${c('<aside>')} for anything placed on the side visually.</li><li>Several ${c('<aside>')} or ${c('<nav>')} landmarks with no labels: users hear "complementary, complementary" and cannot tell them apart.</li><li>Adding ${c('role="search"')} to the ${c('<search>')} element too (redundant).</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
body { display: grid; grid-template-columns: 1fr 200px; gap: 16px; font-family: sans-serif; }
header, footer { grid-column: 1 / -1; background: #eee; padding: 8px; }
aside { background: #f7f2e8; padding: 8px; }
</style></head>
<body>
  <header>
    <search>
      <form action="#" onsubmit="return false">
        <label for="q">Search docs</label>
        <input id="q" type="search" name="q">
        <button>Go</button>
      </form>
    </search>
  </header>
  <main><h1>Service workers</h1><p>A service worker is a script that...</p></main>
  <aside aria-label="Related articles"><h2>Related</h2><ul><li>Caching strategies</li><li>Web app manifest</li></ul></aside>
  <footer>Docs footer</footer>
</body>
</html>` }, run: true },

{ after: 'media', id: 'embedded-content', t: 'Embedded Content: object, embed, map and area',
  b: `<p>Besides ${c('<img>')}, ${c('<video>')}, ${c('<audio>')} and ${c('<iframe>')}, HTML has older embedding elements you will still meet in real projects: ${c('<object>')}, ${c('<embed>')} and image maps (${c('<map>')} with ${c('<area>')}). All are Baseline widely available.</p>
<h3>object: an external resource with a fallback</h3>
${pre(`<object data="/files/report.pdf" type="application/pdf" width="600" height="400">
  <p>Your browser cannot show the PDF. <a href="/files/report.pdf">Download the report</a>.</p>
</object>`)}
<p>${c('<object>')} shows an external resource (most often a PDF, sometimes an SVG). The content inside is the <b>fallback</b>, shown when the browser cannot display the resource. Many mobile browsers do not show PDFs inline, so the fallback link really matters.</p>
<h3>embed: the same idea without fallback</h3>
<p>${c('<embed src="file.pdf" type="application/pdf">')} is a void element: no closing tag and no fallback content. It was built for plugins. Browser plugins (Flash, Java applets, Silverlight) are gone since about 2021, so today ${c('<embed>')} is mainly used for PDFs. Prefer ${c('<object>')} (fallback) or ${c('<iframe>')} (more control: ${c('sandbox')}, ${c('loading="lazy"')}).</p>
<h3>Image maps: clickable areas in one picture</h3>
${pre(`<img src="floor.png" alt="Office floor plan" usemap="#floor" width="400" height="300">
<map name="floor">
  <area shape="rect" coords="0,0,200,150" href="/rooms/kitchen" alt="Kitchen">
  <area shape="circle" coords="300,80,50" href="/rooms/meeting" alt="Meeting room">
  <area shape="poly" coords="0,300,120,180,240,300" href="/rooms/lobby" alt="Lobby">
</map>`)}
<ul><li>${c('usemap="#name"')} on the image links it to ${c('<map name="name">')}.</li>
<li>${c('shape')} is ${c('rect')} (x1,y1,x2,y2), ${c('circle')} (x,y,radius) or ${c('poly')} (x1,y1,x2,y2,...).</li>
<li>Every ${c('<area>')} with ${c('href')} needs an ${c('alt')}: it is the link text for screen readers.</li>
<li>Coordinates are in <b>image pixels</b> and do not scale when CSS resizes the image. For responsive clickable diagrams, an inline SVG with ${c('<a>')} elements around shapes is usually better.</li></ul>
<h3>Which element should I use?</h3>
${tbl(['Content', 'Best choice'], [
  ['Photo, illustration', c('<img>') + ' or ' + c('<picture>')],
  ['Icon or diagram you style or animate', 'inline ' + c('<svg>')],
  ['Another web page, map, video player', c('<iframe>') + ' with ' + c('title')],
  ['PDF preview', c('<object>') + ' with a download link fallback, or a PDF.js viewer'],
  ['Clickable regions of a fixed-size image', c('<map>') + ' and ' + c('<area>') + ', or SVG links'],
])}
<div class="mistake"><b>Common mistakes</b><ul><li>${c('<area>')} without ${c('alt')}: invisible links for screen-reader users.</li><li>Using ${c('<embed>')} for a PDF with no download link for phones.</li><li>Expecting image map areas to follow a responsive image.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
  <p>Click the red square or the blue circle.</p>
  <img alt="Shapes" usemap="#shapes" width="300" height="150"
    src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='150'><rect width='120' height='120' x='10' y='10' fill='tomato'/><circle cx='220' cy='75' r='60' fill='steelblue'/></svg>">
  <map name="shapes">
    <area shape="rect" coords="10,10,130,130" href="#square" alt="Red square">
    <area shape="circle" coords="220,75,60" href="#circle" alt="Blue circle">
  </map>
  <p id="out">Clicked: nothing yet</p>
  <object data="data:text/plain,Hello from an object element" type="text/plain" width="300" height="40">
    <p>Fallback content</p>
  </object>
  <script>
    addEventListener('hashchange', function () { document.getElementById('out').textContent = 'Clicked: ' + location.hash; });
  </script>
</body>
</html>` }, run: true },

{ after: 'controls', id: 'input-types', t: 'Every Input Type in Detail, Including File Uploads',
  b: `<p>${c('<input>')} has 22 types. The right type gives users the right keyboard on phones, a native picker, free validation and better autofill. Here is every type, with what to watch for.</p>
<h3>Text-like types</h3>
${tbl(['Type', 'What you get', 'Watch out'], [
  [c('text'), 'Plain one-line text', 'Default when the type is missing or unknown'],
  [c('search'), 'Text with a clear (x) button on some browsers; Enter key shows "search"', 'Put it inside ' + c('<search>') + ' or a form with role search'],
  [c('email'), 'Email keyboard; checks the format', c('multiple') + ' allows a comma-separated list'],
  [c('url'), 'URL keyboard; requires a scheme like ' + c('https://'), 'Users often type "example.com" and fail validation; consider a hint'],
  [c('tel'), 'Phone keypad', 'No format validation at all (phone formats differ per country); add ' + c('pattern') + ' if needed'],
  [c('password'), 'Hidden characters', 'Use ' + c('autocomplete="current-password"') + ' or ' + c('"new-password"') + '; add a "show password" toggle; never block paste'],
  [c('hidden'), 'Not shown, but submitted', 'Users can change it with DevTools. Never trust it for prices or permissions'],
])}
<h3>Numbers, dates and choices</h3>
${tbl(['Type', 'What you get', 'Watch out'], [
  [c('number'), 'Spinner, numeric keyboard, ' + c('min max step'), 'Not for card numbers, PINs or postcodes (leading zeros, scroll-wheel changes). Use ' + c('type="text" inputmode="numeric"')],
  [c('range'), 'A slider with ' + c('min max step'), 'The value is not shown; pair it with ' + c('<output>') + '. Imprecise for exact values'],
  [c('date'), 'Native date picker; value is always ' + c('YYYY-MM-DD'), 'The displayed format follows the user\'s locale'],
  [c('time'), 'Time picker; value ' + c('HH:MM') + ' (24h)', c('step="1"') + ' adds seconds'],
  [c('datetime-local'), 'Date and time picker', '<b>No time zone</b>. Convert to UTC yourself and store the user\'s zone'],
  [c('month') + ', ' + c('week'), 'Month or ISO week picker', '<b>Limited support</b>: desktop Firefox and Safari show a plain text box. Use a fallback'],
  [c('color'), 'Colour picker; value ' + c('#rrggbb'), 'Works in all major browsers; newer ' + c('alpha') + ' and ' + c('colorspace') + ' attributes have limited support'],
  [c('checkbox') + ', ' + c('radio'), 'On/off, or one of a group with the same ' + c('name'), 'Unchecked boxes are <b>not submitted</b> at all'],
])}
<h3>Buttons</h3>
${tbl(['Type', 'What it does'], [
  [c('submit'), 'Submits the form (prefer ' + c('<button type="submit">') + ', which can hold icons)'],
  [c('reset'), 'Restores every field to its initial value. Rarely good UX: users click it by mistake and lose their work'],
  [c('button'), 'Does nothing by itself; for JavaScript'],
  [c('image'), 'A submit button drawn as an image (' + c('src') + ', needs ' + c('alt') + '). It also sends the click position as ' + c('name.x') + ' and ' + c('name.y')],
])}
<h3>File uploads</h3>
${pre(`<form action="/upload" method="post" enctype="multipart/form-data">
  <label for="docs">Invoices (PDF, max 5 MB)</label>
  <input id="docs" name="docs" type="file" accept=".pdf,application/pdf" multiple>
  <input type="file" name="photo" accept="image/*" capture="environment">
  <button>Upload</button>
</form>`)}
<ul><li>The form needs ${c('method="post"')} and ${c('enctype="multipart/form-data"')}. Without the enctype only the file <b>name</b> is sent.</li>
<li>${c('accept')} filters the file picker (extensions or MIME types). It is a hint: users can still choose other files. The server must check type and size.</li>
<li>${c('multiple')} allows several files; ${c('capture')} asks phones to open the camera directly.</li>
<li>In JavaScript, ${c('input.files')} is a ${c('FileList')}; send it with ${c('FormData')} and ${c('fetch')}. Do not set the ${c('Content-Type')} header yourself: the browser adds the multipart boundary.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>${c('type="number"')} for credit cards and phone numbers.</li><li>Trusting ${c('hidden')} inputs or ${c('accept')} on the server.</li><li>Storing ${c('datetime-local')} values without a time zone.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>label { display: block; margin-top: 8px; }</style></head>
<body>
<form id="f">
  <label>Search <input type="search" name="q"></label>
  <label>Website <input type="url" name="site" placeholder="https://"></label>
  <label>Phone <input type="tel" name="phone" autocomplete="tel"></label>
  <label>Volume <input type="range" name="vol" min="0" max="10" value="5" id="vol"> <output for="vol" id="o">5</output></label>
  <label>Meeting <input type="datetime-local" name="when"></label>
  <label>Week <input type="week" name="wk"></label>
  <label>Colour <input type="color" name="col" value="#c86f4a"></label>
  <label>Files <input type="file" name="files" multiple></label>
  <input type="hidden" name="source" value="lesson">
  <button>Show what would be sent</button>
</form>
<pre id="out"></pre>
<script>
  document.getElementById('vol').addEventListener('input', function (e) { document.getElementById('o').value = e.target.value; });
  document.getElementById('f').addEventListener('submit', function (e) {
    e.preventDefault();
    var lines = [];
    new FormData(this).forEach(function (v, k) { lines.push(k + ' = ' + (v instanceof File ? 'File(' + v.name + ')' : v)); });
    document.getElementById('out').textContent = lines.join('\\n');
  });
</script>
</body>
</html>` }, run: true },

{ after: 'input-types', id: 'select-output-meter', t: 'optgroup, datalist, output, meter and progress',
  b: `<p>These elements finish the form toolkit: grouped options, suggestions, calculated results and gauges.</p>
<h3>select with optgroup</h3>
${pre(`<label for="city">Office</label>
<select id="city" name="city">
  <optgroup label="Europe">
    <option value="dub">Dublin</option>
    <option value="ber" selected>Berlin</option>
  </optgroup>
  <optgroup label="Asia" disabled>
    <option value="sgp">Singapore (opening 2027)</option>
  </optgroup>
</select>`)}
<ul><li>${c('<optgroup label>')} adds a non-selectable heading above a group of options. ${c('disabled')} disables the whole group.</li>
<li>${c('<option value>')} is what is submitted; the text is what users see. ${c('selected')} sets the default.</li>
<li>${c('<select multiple size="5">')} allows several choices, but it is hard to use (Ctrl-click). Checkboxes are usually friendlier.</li></ul>
<h3>datalist: suggestions, not a fixed list</h3>
${pre(`<input list="langs" name="lang">
<datalist id="langs">
  <option value="JavaScript"></option>
  <option value="TypeScript"></option>
</datalist>`)}
<p>The input shows matching suggestions as the user types, but <b>any</b> text is still allowed. Use it for "pick a common value or type your own". For a strict list, use ${c('<select>')}. The look of the suggestion list differs per browser and cannot be styled.</p>
<h3>output: a calculated result</h3>
<p>${c('<output for="a b">')} shows the result of a calculation from other fields (${c('for')} lists their ids). Its implicit role is <b>status</b>, so many screen readers announce changes politely. Its value is <b>not submitted</b> with the form.</p>
<h3>meter versus progress</h3>
${tbl(['', c('<meter>'), c('<progress>')], [
  ['Meaning', 'A measurement in a known range (gauge)', 'How far a task has got'],
  ['Examples', 'Disk usage, password strength, battery', 'Upload, install, multi-step form'],
  ['Attributes', c('value min max low high optimum'), c('value max') + '; no ' + c('value') + ' = indeterminate (spinner-like)'],
  ['Colour', 'Browser colours it green/yellow/red using low/high/optimum', 'One colour'],
])}
${pre(`<label>Disk <meter value="0.82" low="0.6" high="0.8" optimum="0.2">82%</meter></label>
<label>Upload <progress value="35" max="100">35%</progress></label>
<progress aria-label="Loading"></progress>  <!-- indeterminate -->`)}
<p>Always give both a label (a ${c('<label>')} or ${c('aria-label')}) so screen readers know what is measured. The text inside is a fallback for very old browsers.</p>
<div class="step-box"><b>Coming next: customizable select</b><p>Chromium browsers now let you fully style ${c('<select>')} with CSS ${c('appearance: base-select')} and rich option content (icons, ${c('<selectedcontent>')}). It is limited support at the end of 2026; see the "coming next" lesson.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Using ${c('<progress>')} for a static score, or ${c('<meter>')} for a task in progress.</li><li>Expecting ${c('<datalist>')} to restrict input.</li><li>Expecting ${c('<output>')} values in the submitted data.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
<form oninput="total.value = (Number(qty.value) * Number(price.value)).toFixed(2)">
  <label>Product
    <select name="product">
      <optgroup label="Mugs"><option>Blue mug</option><option>Red mug</option></optgroup>
      <optgroup label="Shirts" disabled><option>Logo shirt</option></optgroup>
    </select>
  </label>
  <p><label>Quantity <input id="qty" name="qty" type="number" value="2" min="1"></label>
  <label>Price <input id="price" name="price" type="number" value="9.50" step="0.01"></label></p>
  <p>Total: <output name="total" for="qty price">19.00</output></p>
  <p><label>Language <input list="langs" name="lang"></label>
  <datalist id="langs"><option value="JavaScript"></option><option value="TypeScript"></option><option value="Go"></option></datalist></p>
  <p><label>Disk used <meter value="0.82" low="0.6" high="0.8" optimum="0.2">82%</meter></label></p>
  <p><label>Upload <progress value="35" max="100">35%</progress></label></p>
  <p><label>Waiting <progress></progress></label></p>
</form>
</body>
</html>` }, run: true },

{ after: 'attributes', id: 'global-attrs-more', t: 'More Global Attributes: accesskey, autofocus, spellcheck, translate, autocorrect, nonce, part',
  b: `<p>Global attributes work on (almost) every element. You met ${c('id')}, ${c('class')}, ${c('hidden')}, ${c('lang')} and ${c('data-*')} already. These are the others worth knowing.</p>
${tbl(['Attribute', 'What it does', 'Use it / watch out'], [
  [c('autofocus'), 'Focuses the element when the page loads, or when its ' + c('<dialog>') + ' or popover opens', 'Good inside dialogs and on a search-only page. On normal pages it can skip content for screen-reader users and scroll the page. One per page'],
  [c('accesskey="s"'), 'A keyboard shortcut (Alt+S, Ctrl+Option+S... depends on browser and OS)', 'Often clashes with browser or screen-reader shortcuts and is not discoverable. Rarely worth it; if used, show the key in the UI'],
  [c('spellcheck="false"'), 'Turns the red spelling underline on or off', 'Turn off for usernames, codes, email addresses and code editors'],
  [c('translate="no"'), 'Tells translation tools (browser translate) not to translate this text', 'Brand names, product names, code samples, usernames'],
  [c('autocorrect="off"'), 'Turns automatic spelling correction on virtual keyboards on or off', 'Newly available (Baseline 2025). Turn off for usernames and codes'],
  [c('autocapitalize="none"'), 'Controls automatic capitals on virtual keyboards: ' + c('none, sentences, words, characters'), 'Mobile browsers honour it; support is not complete everywhere, so treat it as a hint'],
  [c('inputmode') + ', ' + c('enterkeyhint'), 'Choose the virtual keyboard and its Enter key label', 'See <a href="#html-forms-advanced">Forms: Advanced Attributes</a>'],
  [c('nonce="r4nd0m"'), 'A one-time token that lets an inline script or style pass a Content Security Policy', 'Must be random per response. Browsers hide it from ' + c('getAttribute') + ' after load to stop leaks; read ' + c('el.nonce')],
  [c('part="label"'), 'Exposes an element inside a shadow DOM so outside CSS can style it with ' + c('::part(label)'), 'The public styling API of a web component'],
  [c('exportparts="label"'), 'Re-exports parts of a nested component through its host', 'Needed when components contain components'],
  [c('title'), 'Advisory text shown as a tooltip', 'Not shown on touch, not reliable for screen readers; never put essential info only there'],
])}
<h3>part and exportparts in practice</h3>
${pre(`<!-- Inside the shadow root of <user-card> -->
<span part="name">Asha</span>
<button part="action">Follow</button>

/* Page CSS */
user-card::part(name)   { font-weight: 700; }
user-card::part(action) { background: #c86f4a; color: white; }`)}
<p>Shadow DOM normally blocks outside styles. ${c('part')} opens a deliberate door: only the parts you name can be styled, so the component can change its inner HTML without breaking users' CSS.</p>
<div class="life"><b>Real-life example</b><p>A login form for a bank sets ${c('autocapitalize="none" autocorrect="off" spellcheck="false"')} on the username field. Before, phones changed "jdoe" to "Jdoe" or "Joe", and users failed to log in.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Using the same ${c('nonce')} value on every response: an attacker can copy it.</li><li>${c('autofocus')} on a field far down a long page.</li><li>Expecting ${c('::part()')} to reach elements without a ${c('part')} attribute.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
user-card::part(name) { font-weight: 700; color: #c86f4a; }
user-card::part(action) { border-radius: 999px; padding: 4px 12px; }
</style></head>
<body>
  <label>Username <input autocapitalize="none" autocorrect="off" spellcheck="false" autofocus></label>
  <p>Our product <span translate="no">DevPath Studio</span> is free.</p>
  <user-card></user-card>
  <script>
    customElements.define('user-card', class extends HTMLElement {
      connectedCallback() {
        this.attachShadow({ mode: 'open' }).innerHTML =
          '<span part="name">Asha</span> <span>(inner text cannot be styled)</span> <button part="action">Follow</button>';
      }
    });
  </script>
</body>
</html>` }, run: true },

{ after: 'popover-inert', id: 'interactive-in-depth', t: 'details, dialog and popover in Depth (with Invoker Commands)',
  b: `<p>Native interactive elements give you keyboard support, focus handling and accessibility for free. This lesson covers the features beyond the basics.</p>
<h3>details: exclusive accordions with name</h3>
${pre(`<details name="faq" open><summary>Shipping</summary><p>3 to 5 days.</p></details>
<details name="faq"><summary>Returns</summary><p>30 days.</p></details>`)}
<p>${c('<details>')} elements with the same ${c('name')} form a group: opening one closes the others (an exclusive accordion). Baseline newly available since 2024. The ${c('toggle')} event fires after it opens or closes; check ${c('el.open')}. Content inside a closed ${c('<details>')} is still found by the browser's find-in-page, which opens it.</p>
<h3>dialog: return values and closing</h3>
${pre(`<dialog id="confirm">
  <form method="dialog">
    <p>Delete this file?</p>
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>
<script>
  confirm.showModal();
  confirm.addEventListener('close', () => console.log(confirm.returnValue));
</script>`)}
<ul><li>${c('showModal()')} opens it modal: top layer, ${c('::backdrop')}, the rest of the page is inert, Esc closes it. ${c('show()')} opens it non-modal.</li>
<li>A ${c('<form method="dialog">')} closes the dialog on submit, and the clicked button's ${c('value')} becomes ${c('dialog.returnValue')}. No JavaScript needed for the buttons.</li>
<li>${c('close(value)')} closes from script. The ${c('cancel')} event fires on Esc; call ${c('preventDefault()')} to ask "discard changes?" first.</li>
<li>Focus moves into the dialog (to the ${c('autofocus')} element if there is one) and returns to the opener when it closes.</li></ul>
<h3>popover: modes, actions and events</h3>
${tbl(['Feature', 'Meaning'], [
  [c('popover') + ' or ' + c('popover="auto"'), 'Light dismiss (click outside or Esc closes it); opening one auto popover closes other unrelated ones'],
  [c('popover="manual"'), 'Only closes when you say so (toasts, persistent panels); several can be open'],
  [c('popovertarget="id"'), 'On a button: toggles the popover'],
  [c('popovertargetaction="show|hide|toggle"'), 'Choose what the button does'],
  [c('showPopover() hidePopover() togglePopover()'), 'The same from JavaScript'],
  [c('beforetoggle') + ' / ' + c('toggle') + ' events', c('event.newState') + ' is "open" or "closed"; beforetoggle can be cancelled when opening'],
  [c(':popover-open'), 'CSS pseudo-class for an open popover'],
])}
<p>The Popover API is Baseline (newly available since 2024/2025). A popover is <b>not modal</b>: it does not trap focus or make the page inert. Use ${c('<dialog>')} with ${c('showModal()')} when the user must answer before continuing.</p>
<h3>Invoker commands: commandfor and command</h3>
${pre(`<button commandfor="settings" command="show-modal">Settings</button>
<dialog id="settings">
  <button commandfor="settings" command="close">Close</button>
</dialog>

<button commandfor="menu" command="toggle-popover">Menu</button>
<div id="menu" popover>...</div>`)}
<p>${c('commandfor')} points a button at an element by id, and ${c('command')} says what to do: ${c('show-modal')}, ${c('close')}, ${c('request-close')} for dialogs; ${c('toggle-popover')}, ${c('show-popover')}, ${c('hide-popover')} for popovers. Custom commands start with two dashes (${c('command="--rotate"')}) and fire a ${c('command')} event on the target that your script handles. This removes most "open the modal" click handlers. Supported by all major engines since late 2025 (Baseline newly available); keep a small script fallback if you support older browser versions.</p>
<h3>Which one?</h3>
${tbl(['Need', 'Use'], [
  ['Show and hide a section of content inline', c('<details>')],
  ['User must respond; block the page', c('<dialog>') + ' + ' + c('showModal()')],
  ['Menu, tooltip-like panel, picker; closes on outside click', c('popover')],
  ['Notification that stays until closed', c('popover="manual"')],
])}
<div class="mistake"><b>Common mistakes</b><ul><li>Opening a dialog with the ${c('open')} attribute and expecting modal behaviour (that is like ${c('show()')}: no backdrop, no inert page).</li><li>Using a popover for a confirmation step that must block the page.</li><li>Forgetting ${c('type="button"')} on buttons inside a normal form, so they submit it.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>
dialog::backdrop { background: rgb(0 0 0 / .4); }
[popover] { border: 1px solid #999; border-radius: 8px; padding: 8px; }
</style></head>
<body>
  <details name="faq" open><summary>Shipping</summary><p>3 to 5 days.</p></details>
  <details name="faq"><summary>Returns</summary><p>30 days.</p></details>

  <p><button id="del">Delete file</button> <span id="result"></span></p>
  <dialog id="confirm">
    <form method="dialog">
      <p>Delete this file?</p>
      <button value="cancel" autofocus>Cancel</button>
      <button value="delete">Delete</button>
    </form>
  </dialog>

  <button popovertarget="menu">Menu</button>
  <div id="menu" popover><p>Profile</p><p>Sign out</p></div>

  <script>
    var dlg = document.getElementById('confirm');
    document.getElementById('del').addEventListener('click', function () { dlg.showModal(); });
    dlg.addEventListener('close', function () { document.getElementById('result').textContent = 'returnValue: ' + dlg.returnValue; });
    document.getElementById('menu').addEventListener('toggle', function (e) { console.log('menu is now', e.newState); });
  </script>
</body>
</html>` }, run: true },

{ after: 'i18n-html', id: 'ruby-bdo', t: 'Ruby Annotations (ruby, rt, rp) and Direction Override (bdo)',
  b: `<p>Two small elements matter a lot for some languages: ${c('<ruby>')} for pronunciation guides in East Asian text, and ${c('<bdo>')} for forcing text direction.</p>
<h3>ruby, rt and rp</h3>
<p><b>Ruby</b> text is a small annotation shown above (or beside) characters, usually to show pronunciation. Japanese uses it as <i>furigana</i> over kanji, Chinese as <i>pinyin</i> or <i>zhuyin</i>. Children's books, language-learning apps and names with rare characters all need it.</p>
${pre(`<ruby>
  漢<rp>(</rp><rt>kan</rt><rp>)</rp>
  字<rp>(</rp><rt>ji</rt><rp>)</rp>
</ruby>`)}
<ul><li>${c('<ruby>')} wraps the base text and its annotations.</li>
<li>${c('<rt>')} (ruby text) holds the annotation for the base text right before it.</li>
<li>${c('<rp>')} (ruby parenthesis) holds fallback brackets. Browsers that support ruby hide them; in plain-text copies or very old browsers you see "漢(kan)字(ji)" instead of a mess.</li>
<li>All are Baseline widely available. CSS ${c('ruby-position')} (over or under) and ${c('ruby-align')} adjust the layout.</li></ul>
<p>Annotate per character (as above) when each character has its own reading, or the whole word at once (${c('<ruby>東京<rt>とうきょう</rt></ruby>')}) when the reading belongs to the word.</p>
<h3>bdo: bidirectional override</h3>
<p>${c('<bdo dir="rtl">')} <b>forces</b> characters to be shown in the given direction, ignoring the normal Unicode bidirectional rules. ${c('<bdo dir="rtl">abc</bdo>')} shows "cba". You rarely need it: for demos of right-to-left text, or for codes that must be shown in a fixed order.</p>
${tbl(['Element', 'What it does', 'Typical use'], [
  [c('<bdi>'), 'Isolates text of unknown direction so it does not disturb the text around it', 'User names in a mixed list: "إيان: 3 posts"'],
  [c('<bdo dir>'), 'Overrides direction completely', 'Rare; demos, special codes'],
  [c('dir') + ' attribute', 'Sets the base direction of an element', c('<html dir="rtl">') + ' for Arabic pages'],
])}
<div class="mistake"><b>Common mistakes</b><ul><li>Using ${c('<bdo>')} when you meant ${c('<bdi>')}: the text comes out reversed.</li><li>Putting pronunciation in brackets as plain text instead of ruby: readers lose the compact layout and screen readers read both.</li><li>Forgetting ${c('lang="ja"')} or ${c('lang="zh"')}, so fonts and line breaking are wrong.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<head><style>ruby { font-size: 2em; } rt { font-size: .45em; color: #c86f4a; }</style></head>
<body>
  <p lang="ja"><ruby>漢<rp>(</rp><rt>kan</rt><rp>)</rp>字<rp>(</rp><rt>ji</rt><rp>)</rp></ruby></p>
  <p lang="ja"><ruby>東京<rp>(</rp><rt>とうきょう</rt><rp>)</rp></ruby></p>
  <p lang="zh"><ruby>你<rt>nǐ</rt>好<rt>hǎo</rt></ruby></p>
  <p>Normal: abc 123 &mdash; Override: <bdo dir="rtl">abc 123</bdo></p>
  <p>User <bdi>إيان</bdi>: 3 posts</p>
</body>
</html>` }, run: true },

{ after: 'ruby-bdo', id: 'html-coming-next', t: 'What Is Coming Next in HTML (Limited Support, End of 2026)',
  b: `<p>These features are real and documented, but at the end of 2026 they do <b>not</b> work in every major browser. Use them only as <b>progressive enhancement</b>: the page must still work without them. Always check current support (MDN, caniuse, web-features "Baseline" badges) before relying on one.</p>
${tbl(['Feature', 'What it does', 'Status (Dec 2026)'], [
  ['Customizable select: ' + c('appearance: base-select') + ', ' + c('<selectedcontent>') + ', a ' + c('<button>') + ' inside ' + c('<select>'), 'Fully stylable native select with images and rich text in options, still accessible', 'Chromium; others working on it. Without support you get a normal select'],
  ['Permission elements: ' + c('<geolocation>') + ' and the proposed ' + c('<usermedia>') + ', ' + c('<camera>') + ', ' + c('<microphone>'), 'A browser-controlled button that asks for a permission at the moment the user clicks it, which is clearer than a surprise prompt', 'Chromium only, experimental; check status'],
  [c('<install>') + ' element / Web Install API', 'A button that installs a web app (PWA)', 'Experimental in Chromium'],
  [c('<model>'), 'Shows a 3D model, like ' + c('<img>') + ' for 3D', 'Safari on visionOS; not elsewhere'],
  [c('popover="hint"') + ' and ' + c('interestfor'), 'Tooltip-style popovers that open on hover or focus ("interest")', 'Chromium first; limited'],
  [c('<dialog closedby="any">') + ' and ' + c('dialog.requestClose()'), 'Light-dismiss for dialogs; closing that fires ' + c('cancel') + ' first', 'Not yet in every engine; check support'],
  [c('headingoffset') + ', ' + c('headingreset'), 'Shift heading levels inside a component, so an embedded h1 becomes h3', 'Proposal stage / limited'],
  [c('writingsuggestions="false"'), 'Turns off browser AI or predictive writing suggestions in a field', 'Chromium and Safari; limited'],
  [c('virtualkeyboardpolicy="manual"'), 'Show the on-screen keyboard only from script', 'Chromium only'],
  [c('elementtiming') + ', ' + c('containertiming'), 'Ask the browser to report render time of an element or a whole region (custom "LCP" for your hero)', 'Chromium only'],
  ['Input types ' + c('month') + ', ' + c('week') + '; color ' + c('alpha') + ' / ' + c('colorspace'), 'Native pickers for month, week and colours with transparency', 'Missing on some desktop browsers'],
])}
<h3>How to adopt a limited feature safely</h3>
<ol class="flow"><li><span>Check support for the browsers your users really use (analytics).</span></li><li><span>Detect it: ${c("'closedBy' in HTMLDialogElement.prototype")}, ${c("CSS.supports('appearance', 'base-select')")}.</span></li><li><span>Make the fallback the normal, working path; add the feature on top.</span></li><li><span>Re-check when browsers update; many features become Baseline within a year or two.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Shipping a feature because it works in your Chrome, while a third of users are on Safari.</li><li>Using polyfills that are heavier than the feature is worth.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
  <ul id="out"></ul>
  <script>
    var checks = {
      'dialog closedby': 'closedBy' in HTMLDialogElement.prototype,
      'dialog requestClose()': 'requestClose' in HTMLDialogElement.prototype,
      'customizable select': CSS.supports('appearance', 'base-select'),
      'popover': 'popover' in HTMLElement.prototype,
      'invoker commands': 'commandForElement' in HTMLButtonElement.prototype,
      'input type=week': (function () { var i = document.createElement('input'); i.type = 'week'; return i.type === 'week'; })()
    };
    for (var k in checks) {
      var li = document.createElement('li');
      li.textContent = k + ': ' + (checks[k] ? 'supported' : 'not supported here');
      document.getElementById('out').appendChild(li);
    }
  </script>
</body>
</html>` }, run: true },
]);

/* ================================ WEB / HTTP ================================ */
add('web', [
{ after: 'headers', id: 'auth-headers', t: 'HTTP Authentication Headers: WWW-Authenticate and Authorization',
  b: `<p>HTTP has a built-in way for a server to say "you must log in" and for a client to send credentials. Even if your app uses cookies or OAuth, you meet these headers in APIs, proxies and admin tools.</p>
<h3>The challenge and the answer</h3>
<ol class="flow"><li><span>The client asks for a protected resource without credentials.</span></li><li><span>The server answers ${c('401 Unauthorized')} with ${c('WWW-Authenticate')}, which names the <b>scheme</b> it accepts.</span></li><li><span>The client repeats the request with ${c('Authorization: <scheme> <credentials>')}.</span></li></ol>
${pre(`HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="api", error="invalid_token", error_description="The token expired"

GET /api/orders HTTP/1.1
Authorization: Bearer eyJhbGciOiJSUzI1NiIs...`)}
<h3>Common schemes</h3>
${tbl(['Scheme', 'Credentials', 'Notes'], [
  [c('Basic'), 'Base64 of ' + c('user:password'), 'Base64 is <b>encoding, not encryption</b>; anyone can decode it. Only over HTTPS. Fine for internal tools and CI webhooks'],
  [c('Bearer'), 'A token (often a JWT or opaque OAuth access token)', 'Whoever holds the token gets access. Errors are described in ' + c('WWW-Authenticate') + ' (' + c('invalid_token') + ', ' + c('insufficient_scope') + ')'],
  [c('Digest'), 'A hash of password and server nonce', 'Old; rarely used now'],
  ['Others', c('Negotiate') + ' (Kerberos in companies), ' + c('AWS4-HMAC-SHA256') + ' (signed requests)', 'Specialised'],
])}
<h3>401 versus 403, and proxies</h3>
<ul><li>${c('401 Unauthorized')} really means "not authenticated": who are you? It should come with ${c('WWW-Authenticate')}.</li>
<li>${c('403 Forbidden')} means "I know who you are, and you may not do this". Logging in again will not help.</li>
<li>Proxies use a parallel pair: ${c('407 Proxy Authentication Required')} with ${c('Proxy-Authenticate')}, answered by ${c('Proxy-Authorization')}. Company proxies and some CI environments use them.</li></ul>
<h3>Browser behaviour you must know</h3>
<p>If a <b>navigation</b> or a ${c('fetch')} gets ${c('401')} with ${c('WWW-Authenticate: Basic')}, the browser shows its own grey login popup. For a single-page app calling an API, that popup is confusing. APIs used by SPAs should answer ${c('401')} with a ${c('Bearer')} challenge (or a JSON error) so your app can show its own login screen.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Logging full request headers: ${c('Authorization')} values end up in log files. Redact them.</li><li>Putting tokens in the URL (${c('?token=...')}): they leak through history, logs and the ${c('Referer')} header.</li><li>Returning 403 when the token is missing, so clients do not know they should refresh it.</li></ul></div>`,
  ex: { l: 'js', c: `// Build a Basic credential and decode it again: it is NOT secret.
function toBase64(str) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const bytes = new TextEncoder().encode(str);
  let out = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const n = (bytes[i] << 16) | ((bytes[i + 1] || 0) << 8) | (bytes[i + 2] || 0);
    out += chars[(n >> 18) & 63] + chars[(n >> 12) & 63] +
      (i + 1 < bytes.length ? chars[(n >> 6) & 63] : '=') +
      (i + 2 < bytes.length ? chars[n & 63] : '=');
  }
  return out;
}
const header = 'Authorization: Basic ' + toBase64('admin:s3cret');
console.log(header);
console.log('Anyone can decode this. Always use HTTPS.');

// Parse a WWW-Authenticate challenge
const challenge = 'Bearer realm="api", error="invalid_token"';
const [scheme, rest] = [challenge.split(' ')[0], challenge.slice(challenge.indexOf(' ') + 1)];
const params = Object.fromEntries(rest.split(/,\\s*/).map(p => p.split('=')).map(([k, v]) => [k, v.replace(/"/g, '')]));
console.log(scheme, params);` }, run: true },

{ after: 'http-security', id: 'cors-headers', t: 'CORS Headers One by One',
  b: `<p>You know the idea of CORS: a page may only <b>read</b> a cross-origin response if the server allows it. This lesson goes through every CORS header, which side sends it, and the mistakes that cause most "blocked by CORS policy" errors.</p>
<h3>Request headers (the browser sets them; JavaScript cannot)</h3>
${tbl(['Header', 'When', 'Meaning'], [
  [c('Origin'), 'Every cross-origin request, and same-origin POSTs', 'Who is asking: ' + c('https://app.shop.com')],
  [c('Access-Control-Request-Method'), 'Preflight only', 'The method the real request will use: ' + c('PUT')],
  [c('Access-Control-Request-Headers'), 'Preflight only', 'Non-safelisted headers the real request will send: ' + c('authorization, content-type')],
])}
<h3>Response headers (your server sets them)</h3>
${tbl(['Header', 'Meaning', 'Notes'], [
  [c('Access-Control-Allow-Origin'), 'Which origin may read the response', 'One exact origin or ' + c('*') + '. Never a list. To allow several, check ' + c('Origin') + ' against an allow-list and echo it back'],
  [c('Access-Control-Allow-Credentials: true'), 'The response may be read even when cookies or HTTP auth were sent', 'Needed with ' + c("fetch(url, { credentials: 'include' })") + '. Then Allow-Origin must be exact, not ' + c('*')],
  [c('Access-Control-Allow-Methods'), 'Methods allowed (preflight answer)', c('GET, POST, PUT, DELETE')],
  [c('Access-Control-Allow-Headers'), 'Request headers allowed (preflight answer)', c('Authorization, Content-Type, X-Request-Id')],
  [c('Access-Control-Max-Age'), 'Seconds the browser may cache the preflight result', 'Browsers cap it (Chromium at 2 hours, Firefox at 24 hours). Saves one round trip per request'],
  [c('Access-Control-Expose-Headers'), 'Response headers JavaScript may read', 'By default JS sees only safelisted ones: Cache-Control, Content-Language, Content-Length, Content-Type, Expires, Last-Modified, Pragma. Add ' + c('X-Total-Count') + ', ' + c('ETag') + ', ' + c('Location') + ' here'],
  [c('Vary: Origin'), 'Tells caches the response depends on the Origin', 'Required when you echo the origin, or a CDN serves one site\'s CORS answer to another'],
  [c('Timing-Allow-Origin'), 'Not CORS, but similar: lets other origins see detailed Resource Timing', 'Useful for CDNs and RUM tools'],
])}
<h3>A full preflight exchange</h3>
${pre(`OPTIONS /api/orders/7 HTTP/1.1
Origin: https://app.shop.com
Access-Control-Request-Method: PUT
Access-Control-Request-Headers: authorization, content-type

HTTP/1.1 204 No Content
Access-Control-Allow-Origin: https://app.shop.com
Access-Control-Allow-Methods: GET, PUT, DELETE
Access-Control-Allow-Headers: authorization, content-type
Access-Control-Allow-Credentials: true
Access-Control-Max-Age: 7200
Vary: Origin`)}
<p>With credentials, the wildcard ${c('*')} has no special meaning in Allow-Origin, Allow-Headers, Allow-Methods or Expose-Headers: list real values.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Protecting the ${c('OPTIONS')} route with authentication. Preflights never carry cookies or the Authorization header, so they get 401 and the real request is blocked.</li><li>Reflecting any ${c('Origin')} with ${c('Allow-Credentials: true')}: every website can now read your users' data.</li><li>Error responses (500, 401) without CORS headers: the browser hides the real status and you only see "CORS error".</li><li>Thinking CORS protects the server. It only controls what browsers let pages read; curl ignores it.</li></ul></div>`,
  ex: { l: 'js', c: `// A tiny CORS decision function, like a server middleware.
const allowList = ['https://app.shop.com', 'https://admin.shop.com'];

function corsHeaders(req) {
  const origin = req.headers.origin;
  if (!origin || !allowList.includes(origin)) return {};   // no CORS headers: browser blocks reading
  const h = { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Vary': 'Origin' };
  if (req.method === 'OPTIONS') {
    h['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE';
    h['Access-Control-Allow-Headers'] = 'authorization, content-type';
    h['Access-Control-Max-Age'] = '7200';
  } else {
    h['Access-Control-Expose-Headers'] = 'ETag, X-Total-Count';
  }
  return h;
}

console.log(corsHeaders({ method: 'OPTIONS', headers: { origin: 'https://app.shop.com' } }));
console.log(corsHeaders({ method: 'GET', headers: { origin: 'https://evil.example' } }));` }, run: true },

{ after: 'cors-headers', id: 'security-headers', t: 'Security Response Headers in Practice',
  b: `<p>A handful of response headers turn on strong browser protections. They cost nothing at runtime and are checked in every security audit. Set them once in your web server, CDN or framework middleware.</p>
${tbl(['Header', 'Protects against', 'Good starting value'], [
  [c('Content-Security-Policy'), 'XSS and data injection: limits where scripts, styles, frames and connections may come from', c("default-src 'self'; script-src 'self' 'nonce-RANDOM'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")],
  [c('Strict-Transport-Security'), 'Downgrade to http and cookie theft on public Wi-Fi', c('max-age=31536000; includeSubDomains') + ' (add ' + c('preload') + ' only when every subdomain is HTTPS)'],
  [c('X-Content-Type-Options'), 'MIME sniffing: a text upload executed as a script', c('nosniff')],
  [c('X-Frame-Options') + ' / CSP ' + c('frame-ancestors'), 'Clickjacking (your page hidden in an iframe)', c("frame-ancestors 'self'") + '; keep ' + c('X-Frame-Options: DENY') + ' for old browsers'],
  [c('Referrer-Policy'), 'Leaking full URLs (with ids or tokens) to other sites', c('strict-origin-when-cross-origin') + ' (the browser default) or ' + c('no-referrer')],
  [c('Permissions-Policy'), 'Your page or embedded iframes using camera, mic, geolocation, payment...', c('camera=(), microphone=(), geolocation=(self)')],
  [c('Cross-Origin-Opener-Policy'), 'Other windows keeping a reference to yours (cross-window attacks, Spectre)', c('same-origin') + ' (see next lesson)'],
  [c('Clear-Site-Data'), 'Data left behind after logout', c('"cache", "cookies", "storage"') + ' on the logout response'],
])}
<h3>CSP with nonces</h3>
${pre(`Content-Security-Policy: script-src 'nonce-4f9a2c' 'strict-dynamic'; object-src 'none'; base-uri 'none'

<script nonce="4f9a2c" src="/app.js"></script>   <!-- runs -->
<script>alert('injected')</script>             <!-- blocked: no nonce -->`)}
<p>The server creates a new random nonce for <b>every</b> response and puts it in both the header and the allowed script tags. ${c("'strict-dynamic'")} lets those trusted scripts load further scripts. This "strict CSP" is stronger and easier to maintain than long host allow-lists. Use ${c('Content-Security-Policy-Report-Only')} first to find what would break (see the reporting lesson).</p>
<h3>Two related headers</h3>
<ul><li>${c('Upgrade-Insecure-Requests: 1')} is a <b>request</b> header the browser sends on navigations to say "I prefer HTTPS". Servers may redirect to HTTPS. Do not confuse it with the CSP directive ${c('upgrade-insecure-requests')}, which rewrites ${c('http://')} sub-resource URLs on your page to ${c('https://')}.</li>
<li>${c('X-XSS-Protection')} is obsolete. Browsers removed the filter; set it to ${c('0')} or leave it out.</li></ul>
<h3>Clear-Site-Data on logout</h3>
<p>${c('Clear-Site-Data: "cache", "cookies", "storage"')} tells the browser to delete this origin's cache, cookies and storage (localStorage, IndexedDB, service workers). ${c('"*"')} means everything. It is widely available; browsers differ slightly in which types they honour, so still clear what you can in code. It is also an emergency "kill switch" for a broken service worker.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>A CSP with ${c("'unsafe-inline'")} in ${c('script-src')}: it gives up most XSS protection.</li><li>HSTS ${c('preload')} before every subdomain has HTTPS: those subdomains break for months.</li><li>Setting headers only on HTML pages, not on API and error responses.</li><li>Reusing one nonce for all responses.</li></ul></div>
<p>The Security topic explains the attacks these headers stop: <a href="#security-headers">Security Headers</a> and <a href="#security-xss-deep">XSS in Depth</a>.</p>`,
  ex: { l: 'js', c: `// Audit a response's headers against a checklist.
const response = {
  'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline'",
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
};

const checks = [
  ['content-security-policy', v => v && !/script-src[^;]*'unsafe-inline'/.test(v), "CSP without 'unsafe-inline' scripts"],
  ['strict-transport-security', v => v && /max-age=\\d{7,}/.test(v), 'HSTS with a long max-age'],
  ['x-content-type-options', v => v === 'nosniff', 'nosniff'],
  ['referrer-policy', v => !!v, 'Referrer-Policy set'],
  ['permissions-policy', v => !!v, 'Permissions-Policy set'],
];
for (const [name, ok, label] of checks) console.log((ok(response[name]) ? 'PASS ' : 'FAIL ') + label);` }, run: true },

{ after: 'security-headers', id: 'cross-origin-isolation', t: 'Cross-Origin Isolation: COOP, COEP, CORP and Origin-Agent-Cluster',
  b: `<p>After the Spectre attacks (2018), browsers learned that any data loaded into a page's process could, in theory, be read by a clever script in that process. Some powerful features, such as ${c('SharedArrayBuffer')} and very precise timers, make those attacks easier. So browsers only give them to pages that are <b>cross-origin isolated</b>: pages that promise not to share a process with untrusted content.</p>
<h3>The three headers</h3>
${tbl(['Header', 'Who sets it', 'Values and meaning'], [
  [c('Cross-Origin-Opener-Policy') + ' (COOP)', 'Your page', c('same-origin') + ': windows from other origins that open you, or that you open, get no reference to you (' + c('window.opener') + ' is null). ' + c('same-origin-allow-popups') + ': keep references to popups you open (OAuth, payments). ' + c('unsafe-none') + ': default'],
  [c('Cross-Origin-Embedder-Policy') + ' (COEP)', 'Your page', c('require-corp') + ': every cross-origin sub-resource must opt in with CORS or CORP. ' + c('credentialless') + ': load cross-origin no-cors resources without cookies instead (support varies)'],
  [c('Cross-Origin-Resource-Policy') + ' (CORP)', 'The resource\'s server', c('same-origin') + ', ' + c('same-site') + ' or ' + c('cross-origin') + ': who may embed this image/script/font. ' + c('same-site') + ' on private files also blocks other sites from loading them'],
])}
${pre(`Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp

// in the page:
console.log(self.crossOriginIsolated); // true -> SharedArrayBuffer is available`)}
<h3>What you get</h3>
<ul><li>${c('SharedArrayBuffer')} for real multi-threaded WebAssembly (video editors, Figma-like tools, ffmpeg.wasm, games).</li>
<li>Higher resolution ${c('performance.now()')} and memory measurement APIs.</li>
<li>A separate process for your page, so its data is safer.</li></ul>
<h3>What can break</h3>
<ul><li>OAuth and payment popups that talk back through ${c('window.opener')}: use ${c('same-origin-allow-popups')} on the opener page, or a redirect flow.</li>
<li>Third-party images, iframes, ads and widgets that do not send CORP or CORS headers stop loading under ${c('require-corp')}.</li>
<li>Start with ${c('Cross-Origin-Embedder-Policy-Report-Only')} and ${c('Cross-Origin-Opener-Policy-Report-Only')} to list what would break.</li></ul>
<h3>Origin-Agent-Cluster and newer options</h3>
<p>${c('Origin-Agent-Cluster: ?1')} asks the browser to isolate your page by <b>origin</b> instead of by site, so ${c('app.example.com')} and ${c('blog.example.com')} do not share an agent cluster (and ${c('document.domain')} tricks stop working). Chromium already does this by default for most pages; check other browsers. ${c('Document-Isolation-Policy')} is a newer Chromium-only header that gives one document isolation without forcing COOP on the whole site; treat it as limited support.</p>
<p>COOP, COEP (${c('require-corp')}) and CORP work in all modern browsers. Even if you never need ${c('SharedArrayBuffer')}, ${c('COOP: same-origin')} and ${c('CORP: same-site')} on private resources are cheap extra protection.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Turning on COEP in production without a report-only phase.</li><li>Expecting ${c('crossOriginIsolated')} to be true with only COOP or only COEP; you need both.</li></ul></div>`,
  ex: { l: 'js', c: `// Decide whether a page would be cross-origin isolated.
function isolated(headers) {
  const coop = headers['cross-origin-opener-policy'];
  const coep = headers['cross-origin-embedder-policy'];
  return coop === 'same-origin' && (coep === 'require-corp' || coep === 'credentialless');
}
console.log(isolated({ 'cross-origin-opener-policy': 'same-origin' }));
console.log(isolated({ 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' }));

// Under require-corp, may this cross-origin image load?
function mayEmbed(resource) {
  return resource.corp === 'cross-origin' || resource.cors === true;
}
console.log('CDN image with CORP cross-origin:', mayEmbed({ corp: 'cross-origin' }));
console.log('Ad image with no headers:', mayEmbed({}));` }, run: true },

{ after: 'cross-origin-isolation', id: 'reporting', t: 'Report-Only Mode, Reporting-Endpoints and NEL',
  b: `<p>A strict policy that breaks production is worse than no policy. That is why most security headers have a <b>report-only</b> twin: the browser does not block anything, it only <b>reports</b> what it would have blocked. You collect the reports, fix your code, then switch to enforcing mode.</p>
<h3>Report-only headers</h3>
${tbl(['Enforcing header', 'Report-only twin', 'Status'], [
  [c('Content-Security-Policy'), c('Content-Security-Policy-Report-Only'), 'Widely available'],
  [c('Cross-Origin-Opener-Policy'), c('Cross-Origin-Opener-Policy-Report-Only'), 'Check support (Chromium-first)'],
  [c('Cross-Origin-Embedder-Policy'), c('Cross-Origin-Embedder-Policy-Report-Only'), 'Check support (Chromium-first)'],
  [c('Permissions-Policy'), c('Permissions-Policy-Report-Only'), 'Limited'],
  [c('Integrity-Policy'), c('Integrity-Policy-Report-Only'), 'Limited: requires Subresource Integrity on scripts'],
])}
<h3>Where reports go: Reporting-Endpoints</h3>
${pre(`Reporting-Endpoints: csp="https://reports.example.com/csp", default="https://reports.example.com/all"
Content-Security-Policy-Report-Only: default-src 'self'; report-to csp; report-uri https://reports.example.com/csp`)}
<ul><li>${c('Reporting-Endpoints')} names endpoints; policies point to them with ${c('report-to <name>')}. It is newly available across browsers.</li>
<li>The browser batches reports and POSTs them as JSON (${c('application/reports+json')}), outside your page, so they do not slow it down.</li>
<li>${c('report-uri')} is the older CSP mechanism (body type ${c('application/csp-report')}). It is deprecated but still widely used; sending both covers all browsers.</li>
<li>The older ${c('Report-To')} header (JSON groups) is deprecated in favour of ${c('Reporting-Endpoints')}.</li></ul>
${pre(`[{
  "type": "csp-violation",
  "url": "https://shop.example.com/checkout",
  "body": {
    "effectiveDirective": "script-src-elem",
    "blockedURL": "https://cdn.tracker.example/t.js",
    "disposition": "report"
  }
}]`)}
<h3>Network Error Logging (NEL)</h3>
<p>${c('NEL')} asks the browser to report <b>network failures</b> users hit when contacting your site: DNS errors, TLS errors, timeouts, connection resets. These failures never reach your server logs, so NEL shows outages you would otherwise miss. It is Chromium-only, so it shows part of your traffic.</p>
${pre(`NEL: {"report_to": "default", "max_age": 86400, "failure_fraction": 0.05}`)}
<h3>Rollout plan</h3>
<ol class="flow"><li><span>Ship the report-only header with an endpoint.</span></li><li><span>Group reports by directive and blocked URL; ignore browser-extension noise (${c('chrome-extension://')}, ${c('moz-extension://')}).</span></li><li><span>Fix or allow legitimate sources.</span></li><li><span>Switch to the enforcing header, keep reporting on.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>A report endpoint with no rate limit or sampling: a busy site can flood it.</li><li>Leaving report-only on forever and believing you are protected.</li></ul></div>`,
  ex: { l: 'js', c: `// Summarise CSP reports by directive and blocked host, skipping extension noise.
const reports = [
  { type: 'csp-violation', body: { effectiveDirective: 'script-src-elem', blockedURL: 'https://cdn.tracker.example/t.js' } },
  { type: 'csp-violation', body: { effectiveDirective: 'script-src-elem', blockedURL: 'https://cdn.tracker.example/t.js' } },
  { type: 'csp-violation', body: { effectiveDirective: 'img-src', blockedURL: 'https://img.partner.example/logo.png' } },
  { type: 'csp-violation', body: { effectiveDirective: 'script-src-elem', blockedURL: 'chrome-extension://abc/inject.js' } },
];
const counts = new Map();
for (const r of reports) {
  const url = r.body.blockedURL;
  if (/^(chrome|moz|safari-web)-extension:/.test(url)) continue;
  const key = r.body.effectiveDirective + ' <- ' + new URL(url).host;
  counts.set(key, (counts.get(key) || 0) + 1);
}
for (const [k, n] of counts) console.log(n + 'x ' + k);` }, run: true },

{ after: 'reporting', id: 'fetch-metadata', t: 'Request Context Headers: Origin, Referer, User-Agent and Fetch Metadata',
  b: `<p>Browsers attach headers that tell the server <b>where a request comes from and why</b>. Servers use them for analytics, debugging and, with fetch metadata, for blocking cross-site attacks.</p>
<h3>Referer and Origin</h3>
<ul><li>${c('Referer')} (yes, misspelled in the standard) is the URL of the page that made the request. ${c('Referrer-Policy')} controls how much is sent; the default ${c('strict-origin-when-cross-origin')} sends only the origin to other sites and nothing from HTTPS to HTTP.</li>
<li>${c('Origin')} is just scheme + host + port. It is sent on CORS requests and on POST requests. It is more reliable than ${c('Referer')} for CSRF checks because privacy settings often strip the referrer.</li></ul>
<h3>User-Agent</h3>
<p>${c('User-Agent')} names the browser and OS. Chromium browsers now send a <b>reduced</b> string with frozen OS and minor version details, to limit fingerprinting. Use it for rough statistics only; for behaviour, use feature detection in JavaScript. Detailed info is available through Client Hints (next lesson).</p>
<h3>Fetch metadata: Sec-Fetch-*</h3>
${tbl(['Header', 'Values', 'Tells you'], [
  [c('Sec-Fetch-Site'), c('same-origin, same-site, cross-site, none'), 'Relationship between the requester and your site; ' + c('none') + ' = user typed the URL or used a bookmark'],
  [c('Sec-Fetch-Mode'), c('navigate, cors, no-cors, same-origin, websocket'), 'How the request was made'],
  [c('Sec-Fetch-Dest'), c('document, iframe, image, script, style, font, empty...'), 'What the response will be used for; ' + c('empty') + ' = fetch/XHR'],
  [c('Sec-Fetch-User'), c('?1'), 'The navigation was triggered by a user click or key (not in every browser)'],
])}
<p>Headers starting with ${c('Sec-')} are <b>forbidden</b> for JavaScript: a page cannot fake them. ${c('Sec-Fetch-Site')}, ${c('-Mode')} and ${c('-Dest')} are Baseline widely available (all major browsers since 2023).</p>
<h3>Resource Isolation Policy</h3>
<p>With a few lines of server code you can reject cross-site requests that your API never expects, which blocks CSRF, cross-site script inclusion and many timing attacks:</p>
${pre(`allow if Sec-Fetch-Site is missing          (old browser or non-browser client)
allow if Sec-Fetch-Site is same-origin, same-site or none
allow if it is a top-level GET navigation   (links from other sites)
otherwise reject with 403`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Rejecting requests without fetch metadata: old browsers, curl and server-to-server calls do not send it.</li><li>Using ${c('Referer')} as the only CSRF defence.</li><li>Parsing ${c('User-Agent')} to decide which features to use.</li></ul></div>`,
  ex: { l: 'js', c: `// Resource Isolation Policy, as server middleware logic.
function allowed(req) {
  const site = req.headers['sec-fetch-site'];
  if (!site) return true;                                   // non-browser or old browser
  if (['same-origin', 'same-site', 'none'].includes(site)) return true;
  if (req.headers['sec-fetch-mode'] === 'navigate' && req.method === 'GET' &&
      !['object', 'embed'].includes(req.headers['sec-fetch-dest'])) return true;
  return false;
}
const cases = [
  { method: 'POST', headers: { 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors' } },
  { method: 'POST', headers: { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'no-cors', 'sec-fetch-dest': 'empty' } },
  { method: 'GET', headers: { 'sec-fetch-site': 'cross-site', 'sec-fetch-mode': 'navigate', 'sec-fetch-dest': 'document' } },
  { method: 'GET', headers: {} },
];
cases.forEach(r => console.log(r.method, r.headers['sec-fetch-site'] || '(none)', '->', allowed(r) ? 'allow' : 'reject 403'));` }, run: true },

{ after: 'fetch-metadata', id: 'client-hints', t: 'Client Hints: Accept-CH, Sec-CH-UA, Save-Data and Network Hints',
  b: `<p><b>Client Hints</b> let a server <b>ask</b> the browser for specific details (device, network, preferences) instead of guessing from one long ${c('User-Agent')} string. Important: at the end of 2026 they are sent by <b>Chromium browsers only</b> (Chrome, Edge, Opera, Samsung Internet). Firefox and Safari do not send them, so every use needs a fallback.</p>
<h3>How it works</h3>
<ol class="flow"><li><span>The server answers with ${c('Accept-CH: Sec-CH-UA-Model, Sec-CH-UA-Platform-Version, ECT')}.</span></li><li><span>The browser remembers this for the origin and sends those hints on later requests.</span></li><li><span>Responses that change based on a hint add it to ${c('Vary')}, so caches keep separate copies.</span></li></ol>
<p>${c('Critical-CH')} lists hints you need on the very first request; the browser retries once with them. Hints are sent only over HTTPS, and to third-party origins only if you delegate them with ${c('Permissions-Policy')} (for example ${c('ch-ua-model=("https://cdn.example")')}).</p>
<h3>The hints by group</h3>
${tbl(['Group', 'Headers', 'Notes'], [
  ['User agent (low entropy, sent by default)', c('Sec-CH-UA') + ', ' + c('Sec-CH-UA-Mobile') + ', ' + c('Sec-CH-UA-Platform'), 'Brand list with major versions, ' + c('?1') + ' on mobile, OS name'],
  ['User agent (high entropy, opt-in)', c('Sec-CH-UA-Full-Version-List, -Platform-Version, -Model, -Arch, -Bitness, -WoW64, -Form-Factors'), 'Detailed versions, device model, CPU; useful for download pages and support tools'],
  ['Device and viewport', c('Sec-CH-DPR') + ', ' + c('Sec-CH-Viewport-Width') + ', ' + c('Sec-CH-Viewport-Height') + ', ' + c('Sec-CH-Width'), 'Let an image server pick the right size; ' + c('srcset') + ' does this in HTML for every browser'],
  ['Network', c('ECT') + ' (4g, 3g, 2g, slow-2g), ' + c('RTT') + ', ' + c('Downlink'), 'Rounded estimates, to limit fingerprinting'],
  ['Data saver', c('Save-Data: on'), 'The user asked to save data: send smaller images, skip autoplay video'],
  ['User preferences', c('Sec-CH-Prefers-Color-Scheme') + ', ' + c('Sec-CH-Prefers-Reduced-Motion') + ', ' + c('Sec-CH-Prefers-Reduced-Transparency'), 'Render the right theme on the server, avoiding a flash of the wrong colours'],
])}
<p>In JavaScript, ${c('navigator.userAgentData')} gives the same user-agent data (${c('getHighEntropyValues()')} for the detailed part), again Chromium only.</p>
<div class="life"><b>Real-life example</b><p>A news site sees ${c('Save-Data: on')} or ${c('ECT: 2g')} and serves a light page without the autoplay video. Safari users get the normal page, and CSS ${c('prefers-reduced-data')}-style logic is not needed on the server.</p></div>
<div class="mistake"><b>Common mistakes</b><ul><li>Forgetting ${c('Vary')}: the CDN serves the 2g version to everyone.</li><li>Building features that only work when hints exist.</li><li>Requesting every high-entropy hint "just in case": it adds bytes and privacy risk.</li></ul></div>`,
  ex: { l: 'js', c: `// Choose an image variant from client hints, with a safe fallback.
function pickImage(h) {
  if (h['save-data'] === 'on' || ['slow-2g', '2g'].includes(h['ect'])) return 'hero-small.avif';
  const dpr = parseFloat(h['sec-ch-dpr'] || '1');
  const width = parseInt(h['sec-ch-viewport-width'] || '0', 10);
  if (!width) return 'hero-medium.avif';          // no hints (Firefox, Safari): default
  return width * dpr > 1600 ? 'hero-large.avif' : 'hero-medium.avif';
}
console.log(pickImage({ 'save-data': 'on' }));
console.log(pickImage({ 'sec-ch-dpr': '2', 'sec-ch-viewport-width': '1280', 'ect': '4g' }));
console.log(pickImage({}));
console.log('Response must include: Vary: Save-Data, ECT, Sec-CH-DPR, Sec-CH-Viewport-Width');` }, run: true },

{ after: 'caching-http', id: 'conditional-requests', t: 'Conditional Requests: Last-Modified, If-Match and Optimistic Locking',
  b: `<p>A <b>conditional request</b> says "do this only if the resource is (or is not) in the state I expect". Caches use it to avoid downloading again; APIs use it to stop two users overwriting each other's changes.</p>
<h3>Validators</h3>
<ul><li>${c('ETag: "v42"')}: an opaque version tag. A <b>weak</b> ETag (${c('W/"v42"')}) means "equivalent content" and cannot be used for byte ranges.</li>
<li>${c('Last-Modified: Wed, 02 Dec 2026 10:00:00 GMT')}: the last change time, with one-second precision. ETags are more exact; send both when you can.</li></ul>
<h3>The conditional headers</h3>
${tbl(['Header', 'Used with', 'If the condition fails'], [
  [c('If-None-Match: "v42"'), 'GET (cache revalidation)', c('304 Not Modified') + ', no body: "your copy is fine"'],
  [c('If-Modified-Since: <date>'), 'GET', c('304 Not Modified')],
  [c('If-Match: "v42"'), 'PUT, PATCH, DELETE', c('412 Precondition Failed') + ': someone changed it since you read it'],
  [c('If-Unmodified-Since: <date>'), 'PUT, PATCH, DELETE', c('412 Precondition Failed')],
  [c('If-None-Match: *'), 'PUT (create)', c('412') + ': "create only if it does not exist yet"'],
  [c('If-Range: "v42"'), 'GET with ' + c('Range'), 'Server sends the whole resource (200) instead of the part (see Range requests)'],
])}
<h3>Optimistic locking: preventing lost updates</h3>
<ol class="flow"><li><span>Ana and Ben both GET ${c('/docs/7')} and receive ${c('ETag: "v1"')}.</span></li><li><span>Ana saves: ${c('PUT /docs/7')} with ${c('If-Match: "v1"')}. It matches, so the server saves and returns ${c('ETag: "v2"')}.</span></li><li><span>Ben saves with ${c('If-Match: "v1"')}. The current version is v2, so he gets ${c('412')}. His app reloads the document and shows a "this was changed, review and merge" message instead of silently deleting Ana's work.</span></li></ol>
<p>A server can <b>require</b> preconditions on writes by answering ${c('428 Precondition Required')} when ${c('If-Match')} is missing. With ${c('fetch')}, read the ETag with ${c("response.headers.get('ETag')")}; for cross-origin APIs it must be listed in ${c('Access-Control-Expose-Headers')}.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Generating ETags from data that differs per server (file inode, timestamps of the build), so every server in the cluster gives a different ETag and caching never works.</li><li>Comparing weak ETags for ${c('If-Match')} (it needs strong comparison).</li><li>Returning ${c('409')} or ${c('400')} instead of ${c('412')} for a failed precondition.</li></ul></div>`,
  ex: { l: 'js', c: `// Simulate a server that uses ETags for optimistic locking.
const db = { doc: { text: 'Hello', version: 1 } };
const etag = () => '"v' + db.doc.version + '"';

function handle(req) {
  if (req.method === 'GET') {
    if (req.headers['if-none-match'] === etag()) return { status: 304 };
    return { status: 200, etag: etag(), body: db.doc.text };
  }
  if (req.method === 'PUT') {
    if (!req.headers['if-match']) return { status: 428 };
    if (req.headers['if-match'] !== etag()) return { status: 412 };
    db.doc = { text: req.body, version: db.doc.version + 1 };
    return { status: 200, etag: etag() };
  }
}
const read = handle({ method: 'GET', headers: {} });
console.log('read', read);
console.log('revalidate', handle({ method: 'GET', headers: { 'if-none-match': read.etag } }));
console.log('Ana saves', handle({ method: 'PUT', headers: { 'if-match': read.etag }, body: 'Hello Ana' }));
console.log('Ben saves', handle({ method: 'PUT', headers: { 'if-match': read.etag }, body: 'Hello Ben' }));
console.log('No precondition', handle({ method: 'PUT', headers: {}, body: 'x' }));` }, run: true },

{ after: 'content-negotiation', id: 'range-requests', t: 'Range Requests: Resumable Downloads and Video Seeking',
  b: `<p>A <b>range request</b> asks for only part of a resource. It is how video players jump to minute 40 without downloading the first 39, how download managers resume after a dropped connection, and how PDF viewers show page 1 of a large file first.</p>
<h3>The headers</h3>
${tbl(['Header', 'Side', 'Example'], [
  [c('Accept-Ranges'), 'Response', c('Accept-Ranges: bytes') + ' (supported) or ' + c('none')],
  [c('Range'), 'Request', c('Range: bytes=0-1023') + ' (first KB), ' + c('bytes=1024-') + ' (from 1024 to the end), ' + c('bytes=-500') + ' (last 500 bytes)'],
  [c('Content-Range'), 'Response', c('Content-Range: bytes 0-1023/146515') + ' (this part / total size)'],
  [c('If-Range'), 'Request', 'An ETag or date: "send the range only if the file has not changed, otherwise send the whole new file"'],
])}
${pre(`GET /videos/talk.mp4 HTTP/1.1
Range: bytes=1048576-2097151
If-Range: "a1b2c3"

HTTP/1.1 206 Partial Content
Content-Range: bytes 1048576-2097151/52428800
Content-Length: 1048576
Content-Type: video/mp4`)}
<h3>Status codes</h3>
<ul><li>${c('206 Partial Content')}: here is the part you asked for.</li>
<li>${c('200 OK')}: the server ignored the range (no support, or ${c('If-Range')} did not match) and sends everything. Clients must handle this.</li>
<li>${c('416 Range Not Satisfiable')}: the range is outside the file; the response includes ${c('Content-Range: bytes */146515')} with the real size.</li>
<li>Several ranges at once (${c('bytes=0-99,200-299')}) come back as ${c('multipart/byteranges')}; rarely used.</li></ul>
<h3>Resuming a download</h3>
<ol class="flow"><li><span>You downloaded 30 MB of a 50 MB file and remembered its ${c('ETag')}.</span></li><li><span>Send ${c('Range: bytes=31457280-')} and ${c('If-Range: <etag>')}.</span></li><li><span>206 means append the bytes. 200 means the file changed: start again from zero.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Serving videos from an endpoint that ignores ${c('Range')}: Safari in particular refuses to play or seek such videos.</li><li>Mixing ranges and on-the-fly compression: the byte positions refer to the encoded bytes, which can differ between responses. Do not compress already-compressed media.</li><li>Off-by-one errors: ranges are <b>inclusive</b>, so ${c('bytes=0-1023')} is 1024 bytes.</li></ul></div>`,
  ex: { l: 'js', c: `// Parse a single Range header and build the response metadata.
function rangeResponse(rangeHeader, size) {
  const m = /^bytes=(\\d*)-(\\d*)$/.exec(rangeHeader || '');
  if (!m) return { status: 200, length: size };
  let start, end;
  if (m[1] === '') { start = Math.max(0, size - Number(m[2])); end = size - 1; }  // suffix: last N bytes
  else { start = Number(m[1]); end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return { status: 416, contentRange: 'bytes */' + size };
  return { status: 206, contentRange: 'bytes ' + start + '-' + end + '/' + size, length: end - start + 1 };
}
console.log(rangeResponse('bytes=0-1023', 146515));
console.log(rangeResponse('bytes=146000-', 146515));
console.log(rangeResponse('bytes=-500', 146515));
console.log(rangeResponse('bytes=200000-', 146515));
console.log(rangeResponse(undefined, 146515));` }, run: true },

{ after: 'range-requests', id: 'framing-connections', t: 'Message Framing and Connections: Content-Length, Chunked, Keep-Alive, Alt-Svc',
  b: `<p>Every HTTP message needs a way to say "the body ends here", and every client needs to decide whether to reuse its connection. These headers are mostly set by servers and proxies, but they explain many real bugs.</p>
<h3>Where does the body end?</h3>
<ul><li>${c('Content-Length: 1532')}: the body is exactly 1532 <b>bytes</b>. Bytes, not characters: "é" is 2 bytes in UTF-8.</li>
<li>${c('Transfer-Encoding: chunked')} (HTTP/1.1 only): the body comes in chunks, each prefixed by its size, ending with a zero-size chunk. The server can start sending before it knows the total size (streaming HTML, large exports).</li>
<li>HTTP/2 and HTTP/3 split messages into <b>frames</b> themselves, so chunked encoding is <b>not allowed</b> there. Frameworks handle this; you just stream.</li></ul>
${pre(`HTTP/1.1 200 OK
Transfer-Encoding: chunked
Trailer: Server-Timing

7\\r\\n
Hello, \\r\\n
6\\r\\n
world!\\r\\n
0\\r\\n
Server-Timing: total;dur=120\\r\\n
\\r\\n`)}
<h3>Trailers and TE</h3>
<p><b>Trailers</b> are header fields sent <b>after</b> the body, for values only known at the end (a checksum, total time). ${c('Trailer')} announces which fields will come; ${c('TE: trailers')} in the request says the client accepts them. gRPC depends on trailers (it sends ${c('grpc-status')} as an HTTP/2 trailer), which is one reason gRPC cannot run directly from browsers.</p>
<h3>Request smuggling</h3>
<p>If a proxy and the server behind it disagree about where a body ends (one reads ${c('Content-Length')}, the other ${c('Transfer-Encoding')}), an attacker can hide a second request inside the first. Keep proxies and servers up to date, reject messages that contain both headers, and prefer HTTP/2 end to end.</p>
<h3>Connections: Connection, Keep-Alive, Upgrade</h3>
<ul><li>HTTP/1.1 connections are <b>persistent</b> by default. ${c('Connection: close')} ends one after the response. ${c('Keep-Alive: timeout=5, max=100')} hints how long an idle connection stays open.</li>
<li>These connection-specific headers are <b>forbidden in HTTP/2 and HTTP/3</b>, which keep one connection and multiplex many requests on it.</li>
<li>${c('Upgrade: websocket')} with ${c('Connection: Upgrade')} switches protocols (status ${c('101')}); see the WebSocket handshake lesson.</li></ul>
<h3>Alt-Svc: finding HTTP/3</h3>
<p>Browsers first connect over TCP (HTTP/1.1 or 2). The server can advertise ${c('Alt-Svc: h3=":443"; ma=86400')}, meaning "the same site is also available over HTTP/3 (QUIC, UDP) on port 443, remember it for a day". Next time the browser tries HTTP/3. DNS ${c('HTTPS')} records can announce it even earlier.</p>
<h3>Describing the body</h3>
<ul><li>${c('Content-Language: de')}: the language of the content for its intended audience. Use it with ${c('Accept-Language')} negotiation; it does not change how the browser renders (use the ${c('lang')} attribute for that).</li>
<li>${c('Content-Location: /reports/7.json')}: the direct URL of the representation you got back, for example after content negotiation on ${c('/reports/7')}.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Computing ${c('Content-Length')} with ${c("string.length")} instead of the byte length: clients hang or cut the body.</li><li>Setting ${c('Connection')} or ${c('Keep-Alive')} headers in an HTTP/2 app: some clients reject the response.</li><li>A proxy that buffers chunked responses, killing your streaming.</li></ul></div>`,
  ex: { l: 'js', c: `// Content-Length counts bytes, not characters.
const body = JSON.stringify({ name: 'José', city: 'Zürich', emoji: '🚀' });
console.log('characters:', body.length);
console.log('bytes (Content-Length):', new TextEncoder().encode(body).length);

// Build a chunked HTTP/1.1 body by hand.
function chunked(parts) {
  return parts.map(p => {
    const bytes = new TextEncoder().encode(p).length;
    return bytes.toString(16) + '\\r\\n' + p + '\\r\\n';
  }).join('') + '0\\r\\n\\r\\n';
}
console.log(JSON.stringify(chunked(['Hello, ', 'world!'])));` }, run: true },

{ after: 'live', id: 'websocket-handshake', t: 'The WebSocket Handshake: Upgrade and Sec-WebSocket-* Headers',
  b: `<p>A WebSocket starts life as a normal HTTP/1.1 request that asks to <b>upgrade</b> the connection. Knowing the handshake helps when WebSockets work locally but fail behind a proxy or load balancer.</p>
${pre(`GET /chat HTTP/1.1
Host: app.example.com
Upgrade: websocket
Connection: Upgrade
Origin: https://app.example.com
Sec-WebSocket-Version: 13
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Protocol: chat.v2, chat.v1
Sec-WebSocket-Extensions: permessage-deflate

HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
Sec-WebSocket-Protocol: chat.v2
Sec-WebSocket-Extensions: permessage-deflate`)}
${tbl(['Header', 'Meaning'], [
  [c('Upgrade') + ' + ' + c('Connection: Upgrade'), 'Ask to switch this connection to the WebSocket protocol'],
  [c('Sec-WebSocket-Version: 13'), 'The protocol version; 13 is the only one in use'],
  [c('Sec-WebSocket-Key'), 'A random 16-byte value, base64. Not security; it proves the server really speaks WebSocket'],
  [c('Sec-WebSocket-Accept'), 'Server\'s answer: base64(SHA-1(key + "258EAFA5-E914-47DA-95CA-C5AB0DC85B11")). The browser checks it'],
  [c('Sec-WebSocket-Protocol'), 'Subprotocol negotiation. Client offers a list (' + c("new WebSocket(url, ['chat.v2', 'chat.v1'])") + '); server picks exactly one. Good for versioning your message format'],
  [c('Sec-WebSocket-Extensions'), 'Extensions such as ' + c('permessage-deflate') + ' (compression)'],
  [c('101 Switching Protocols'), 'Success. From now on the TCP connection carries WebSocket frames, not HTTP'],
])}
<h3>Security: check Origin yourself</h3>
<p>WebSockets are <b>not covered by CORS</b>. Any website can open a WebSocket to your server, and the browser sends your user's cookies. If you authenticate WebSockets with cookies, the server <b>must</b> check the ${c('Origin')} header against an allow-list, or attackers can perform Cross-Site WebSocket Hijacking. Alternatively, authenticate with a short-lived token sent in the first message.</p>
<h3>Proxies and load balancers</h3>
<ul><li>${c('Upgrade')} and ${c('Connection')} are hop-by-hop headers: a reverse proxy must forward them explicitly. In nginx: ${c('proxy_http_version 1.1; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade";')}</li>
<li>Raise idle timeouts (many proxies close connections after 60 seconds of silence) and send ping or heartbeat messages.</li>
<li>WebSockets over HTTP/2 use a different mechanism (extended CONNECT, RFC 8441). Browsers and servers handle it; you rarely see it.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>No ${c('Origin')} check on a cookie-authenticated socket.</li><li>A proxy that drops the ${c('Upgrade')} header: the server answers 200 or 400 instead of 101.</li><li>Putting tokens in the WebSocket URL query string, where they end up in access logs.</li></ul></div>`,
  ex: { l: 'js', c: `// Server-side subprotocol choice and Origin check during the handshake.
const allowedOrigins = new Set(['https://app.example.com']);
const supported = ['chat.v3', 'chat.v2'];   // server preference order

function handshake(req) {
  if (req.headers.upgrade?.toLowerCase() !== 'websocket') return { status: 400, reason: 'not an upgrade' };
  if (req.headers['sec-websocket-version'] !== '13') return { status: 426, reason: 'version' };
  if (!allowedOrigins.has(req.headers.origin)) return { status: 403, reason: 'origin not allowed' };
  const offered = (req.headers['sec-websocket-protocol'] || '').split(',').map(s => s.trim());
  const chosen = supported.find(p => offered.includes(p));
  return { status: 101, protocol: chosen || '(none)' };
}
const base = { upgrade: 'websocket', 'sec-websocket-version': '13', 'sec-websocket-protocol': 'chat.v2, chat.v1' };
console.log(handshake({ headers: { ...base, origin: 'https://app.example.com' } }));
console.log(handshake({ headers: { ...base, origin: 'https://evil.example' } }));` }, run: true },

{ after: 'devtools', id: 'server-timing', t: 'Server-Timing and Timing-Allow-Origin: Backend Timings in DevTools',
  b: `<p>When a page is slow, the first question is "is it the network, the server or the browser?". ${c('Server-Timing')} lets your server tell the browser how long each backend step took. DevTools shows it in the Network panel (Timing tab), and JavaScript can read it and send it to your monitoring.</p>
${pre(`Server-Timing: db;dur=53.2;desc="Orders query", cache;desc="Redis hit";dur=2.1, app;dur=118`)}
<ul><li>Each metric has a name, an optional ${c('dur')} (milliseconds) and an optional ${c('desc')}.</li>
<li>A metric can have no duration, just to pass a flag: ${c('cdn-cache;desc="HIT"')}. CDNs such as Cloudflare and Fastly add their own metrics.</li>
<li>It can also be sent as an HTTP trailer, so the total time is known after streaming the body.</li></ul>
<h3>Reading it in JavaScript</h3>
${pre(`const [nav] = performance.getEntriesByType('navigation');
for (const t of nav.serverTiming) {
  console.log(t.name, t.duration, t.description);
}
// for other requests: performance.getEntriesByType('resource')`)}
<p>${c('serverTiming')} is only exposed in secure contexts (HTTPS). Real-user monitoring tools collect it next to Core Web Vitals, so you can see "LCP is slow because the database query takes 900 ms for users in Asia".</p>
<h3>Timing-Allow-Origin</h3>
<p>For <b>cross-origin</b> resources (your API on another domain, a CDN), the browser hides detailed timings (DNS, connect, TLS, server-timing values) from the page unless the resource's server sends ${c('Timing-Allow-Origin: https://www.example.com')} (or ${c('*')}). Without it, Resource Timing entries show zeros for most phases.</p>
<h3>Privacy and security</h3>
<p>Anyone can see these headers. Do not expose internal host names, SQL, user ids or detailed timings that help attackers (for example timing differences that reveal whether an account exists). Many teams send detailed Server-Timing only to internal users or in staging.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Forgetting Timing-Allow-Origin on the CDN and wondering why RUM data shows 0 ms for every phase.</li><li>Leaking internal details ("db-primary-eu-3") in descriptions.</li></ul></div>`,
  ex: { l: 'js', c: `// Parse a Server-Timing header value into objects.
function parseServerTiming(value) {
  return value.split(',').map(part => {
    const [name, ...params] = part.trim().split(';').map(s => s.trim());
    const metric = { name, duration: 0, description: '' };
    for (const p of params) {
      const [k, v] = p.split('=');
      if (k === 'dur') metric.duration = Number(v);
      if (k === 'desc') metric.description = v.replace(/^"|"$/g, '');
    }
    return metric;
  });
}
const header = 'db;dur=53.2;desc="Orders query", cache;desc="Redis hit";dur=2.1, app;dur=118';
const metrics = parseServerTiming(header);
metrics.forEach(m => console.log(m.name.padEnd(6), String(m.duration).padStart(6), 'ms', m.description));
console.log('slowest:', metrics.reduce((a, b) => (b.duration > a.duration ? b : a)).name);` }, run: true },

{ after: 'client-hints', id: 'web-coming-next', t: 'What Is Coming Next in HTTP (Limited Support, End of 2026)',
  b: `<p>These headers are documented on MDN but, at the end of 2026, work only in some browsers (mostly Chromium) or are still experiments. Learn the ideas; use them only as optional improvements with a working fallback, and check current support first.</p>
${tbl(['Feature', 'Headers', 'What it is for'], [
  ['Speculation rules', c('Speculation-Rules') + ', ' + c('Sec-Speculation-Tags') + ', ' + c('Sec-Purpose: prefetch') + ', ' + c('Supports-Loading-Mode'), 'Prefetch or prerender likely next pages for instant navigation (see the browser lesson on bfcache and speculation)'],
  ['No-Vary-Search', c('No-Vary-Search: params=("utm_source" "utm_medium")'), 'Tell caches that some query parameters do not change the response, so ' + c('?utm_source=x') + ' reuses the cached page'],
  ['Compression dictionaries', c('Use-As-Dictionary') + ', ' + c('Available-Dictionary') + ', ' + c('Dictionary-ID') + ' and encodings ' + c('dcb') + ', ' + c('dcz'), 'Use the previous version of a file as a dictionary, so an update downloads only the differences (often 80-90% smaller)'],
  ['Integrity Policy', c('Integrity-Policy') + ', ' + c('Integrity-Policy-Report-Only'), 'Require Subresource Integrity hashes on every script'],
  ['Document Isolation', c('Document-Isolation-Policy'), 'Cross-origin isolation for one document without COOP/COEP everywhere'],
  ['Device Bound Session Credentials', c('Secure-Session-Registration') + ', ' + c('Secure-Session-Challenge') + ', ' + c('Secure-Session-Response') + ', ' + c('Secure-Session-Skipped') + ', ' + c('Sec-Secure-Session-Id'), 'Bind session cookies to a key stored in the device hardware, so stolen cookies are useless on another machine'],
  ['Storage Access', c('Sec-Fetch-Storage-Access') + ', ' + c('Activate-Storage-Access'), 'Let embedded third-party content request its cookies with fewer round trips'],
  ['FedCM login status', c('Set-Login: logged-in') + ' / ' + c('logged-out'), 'An identity provider tells the browser the user\'s login state for federated sign-in without third-party cookies'],
  ['Private State Tokens', c('Sec-Private-State-Token') + ' and related', 'Anti-fraud trust signals without cross-site tracking'],
  ['HTTP message signatures', c('Signature-Input') + ', ' + c('Signature') + ', ' + c('Unencoded-Digest'), 'Sign requests and responses (RFC 9421) and check body integrity'],
  ['Global Privacy Control', c('Sec-GPC: 1'), 'The user does not want their data sold or shared. Firefox, Brave and DuckDuckGo send it; some laws (California) treat it as a legal opt-out'],
  ['Network restrictions', c('Connection-Allowlist') + ' (and report-only)', 'Experimental: limit which hosts a page may connect to'],
])}
<h3>How to approach new headers</h3>
<ol class="flow"><li><span>Start from the problem (slow repeat visits, stolen sessions), not the header.</span></li><li><span>Check MDN browser compatibility and the web-features Baseline badge.</span></li><li><span>Add the header so that browsers that ignore it still get a correct response.</span></li><li><span>Measure the effect with real-user monitoring before you invest more.</span></li></ol>
<div class="mistake"><b>Common mistakes</b><ul><li>Assuming a header protects all users when only Chromium understands it.</li><li>Copying experimental header names from old blog posts; names changed several times during trials.</li></ul></div>`,
  ex: { l: 'js', c: `// No-Vary-Search idea: build a cache key that ignores tracking parameters.
function cacheKey(url, ignored) {
  const u = new URL(url);
  for (const p of ignored) u.searchParams.delete(p);
  u.searchParams.sort();
  return u.pathname + (u.search || '');
}
const ignore = ['utm_source', 'utm_medium', 'utm_campaign'];
const a = cacheKey('https://shop.example/shoes?color=red&utm_source=mail', ignore);
const b = cacheKey('https://shop.example/shoes?utm_campaign=x&color=red', ignore);
console.log(a);
console.log(b);
console.log('same cache entry:', a === b);` }, run: true },
]);

/* ================================ BROWSER ================================ */
add('browser', [
{ after: 'loading', id: 'bfcache-speculation', t: 'Back/Forward Cache, Page Lifecycle and Speculation Rules',
  b: `<p>The fastest navigation is one that is already done. Browsers have two tools for that: the <b>back/forward cache</b> (bfcache) for going back, and <b>speculation rules</b> for going forward.</p>
<h3>Back/forward cache</h3>
<p>When the user leaves a page, the browser can keep the <b>whole live page</b> (DOM, JavaScript heap, scroll position) frozen in memory. Pressing Back restores it instantly, with no network and no re-render. All major browsers have a bfcache. About one in ten navigations on mobile are back or forward, so this matters for Core Web Vitals too.</p>
<p>A page is <b>not</b> put in the bfcache (or is evicted) when, for example:</p>
<ul><li>It has an ${c('unload')} event handler. ${c('unload')} is unreliable and being deprecated; use ${c('pagehide')} or ${c('visibilitychange')} instead.</li>
<li>Its HTML was served with ${c('Cache-Control: no-store')} (Chromium now relaxes this in some cases; check current behaviour).</li>
<li>It holds things that cannot be frozen safely, such as an open WebSocket or an unfinished IndexedDB transaction, in some browsers.</li>
<li>It was opened with ${c('window.opener')} references kept.</li></ul>
<p>DevTools (Application, Back/forward cache) tests a page and lists the blocking reasons.</p>
${pre(`addEventListener('pageshow', (e) => {
  if (e.persisted) {
    // Restored from bfcache: refresh data that may be stale (cart count, notifications)
    refreshBadge();
  }
});
addEventListener('pagehide', () => socket?.close());`)}
<h3>Page lifecycle: when to save data</h3>
<p>On phones, users switch apps and the browser may kill the tab without warning. The last reliable moment is ${c('visibilitychange')} to ${c('hidden')}. Save drafts and send analytics there, using ${c('navigator.sendBeacon()')} or ${c("fetch(url, { keepalive: true })")} so the request survives the page closing.</p>
<h3>Speculation rules: prefetch and prerender</h3>
${pre(`<script type="speculationrules">
{
  "prerender": [{ "where": { "href_matches": "/products/*" }, "eagerness": "moderate" }],
  "prefetch":  [{ "urls": ["/checkout"], "eagerness": "eager" }]
}
</script>`)}
<ul><li><b>Prefetch</b> downloads the next page's HTML. <b>Prerender</b> loads and renders the whole page in a hidden tab, so the navigation is instant.</li>
<li>${c('eagerness')}: ${c('immediate')} / ${c('eager')} (as soon as possible), ${c('moderate')} (on hover), ${c('conservative')} (on pointer down).</li>
<li>Rules can also come from a response header: ${c('Speculation-Rules: "/rules.json"')}. Speculative requests carry ${c('Sec-Purpose: prefetch')} (plus ${c(';prerender')}) and optionally ${c('Sec-Speculation-Tags')}, so servers can tell them apart. ${c('Supports-Loading-Mode: credentialed-prerender')} lets a same-site, cross-origin page opt in to being prerendered.</li>
<li><b>Limited support</b>: Chromium browsers only. Other browsers ignore the script, so it is a safe progressive enhancement.</li>
<li>A prerendered page runs JavaScript before the user sees it. Delay analytics "page views" until ${c('document.prerendering')} is false (listen for ${c('prerenderingchange')}).</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Prerendering URLs with side effects (${c('/logout')}, "add to cart" links).</li><li>Using ${c('unload')} for analytics, which both loses data and blocks the bfcache.</li><li>Showing stale data after a bfcache restore because nothing listens to ${c('pageshow')}.</li></ul></div>`,
  ex: { l: 'html', c: `<!doctype html>
<html lang="en">
<body>
  <p>Open this example, follow the link, then press Back.</p>
  <a href="https://example.com/">Go to example.com</a>
  <ul id="log"></ul>
  <script>
    function log(msg) { var li = document.createElement('li'); li.textContent = new Date().toLocaleTimeString() + ' ' + msg; document.getElementById('log').appendChild(li); }
    addEventListener('pageshow', function (e) { log('pageshow, persisted (from bfcache) = ' + e.persisted); });
    addEventListener('pagehide', function (e) { log('pagehide, persisted = ' + e.persisted); });
    document.addEventListener('visibilitychange', function () { log('visibility: ' + document.visibilityState); });
    log('prerendering supported: ' + ('prerendering' in document));
  </script>
</body>
</html>` }, run: true },
]);

/* ================================ PWA ================================ */
add('pwa', [
{ after: 'sw-lifecycle', id: 'sw-headers', t: 'Service Worker HTTP Headers, Scope and Navigation Preload',
  b: `<p>A few HTTP details decide whether your service worker controls the right pages, updates on time, and avoids slowing down navigations.</p>
<h3>Scope and Service-Worker-Allowed</h3>
<p>By default a service worker can only control pages under the <b>folder of its script</b>. ${c('/js/sw.js')} controls ${c('/js/...')}, not your whole site. The simple fix is to serve ${c('sw.js')} from the root. If you cannot (some frameworks put it under ${c('/assets/')}), the server can widen the allowed scope:</p>
${pre(`# response for /assets/sw.js
Service-Worker-Allowed: /

// page
navigator.serviceWorker.register('/assets/sw.js', { scope: '/' });`)}
<p>Without that header the registration with ${c("scope: '/'")} fails with a security error.</p>
<h3>The Service-Worker request header</h3>
<p>When the browser downloads a service worker script, it adds ${c('Service-Worker: script')}. Servers and CDNs can use it to recognise these requests, for example to make sure they are never served a cached HTML error page or a redirect.</p>
<h3>HTTP caching of sw.js</h3>
<ul><li>The browser checks for an updated ${c('sw.js')} on navigations and, by default (${c("updateViaCache: 'imports'")}), it <b>bypasses the HTTP cache</b> for the main script. Scripts loaded with ${c('importScripts()')} may still come from the HTTP cache.</li>
<li>Still serve ${c('sw.js')} with ${c('Cache-Control: no-cache')} (or a short max-age) so CDNs and proxies do not hold an old copy.</li>
<li>Never give ${c('sw.js')} a content-hashed name: the page would register a new URL each release and old workers would linger.</li></ul>
<h3>Navigation preload</h3>
<p>When a page navigation happens and the service worker is not running, the browser must first start it (tens to hundreds of milliseconds on phones) before your ${c('fetch')} handler can even request the page. <b>Navigation preload</b> starts the network request <b>in parallel</b> with the worker start-up.</p>
${pre(`// sw.js
self.addEventListener('activate', (e) => {
  e.waitUntil(self.registration.navigationPreload?.enable());
});
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith((async () => {
    const preloaded = await e.preloadResponse;   // started before the SW was ready
    if (preloaded) return preloaded;
    try { return await fetch(e.request); }
    catch { return caches.match('/offline.html'); }
  })());
});`)}
<p>Preload requests carry ${c('Service-Worker-Navigation-Preload: true')}. You can change the value with ${c("navigationPreload.setHeaderValue('v2')")}; the server can then return a lighter response (only the content part, not the full shell). If it does, it must send ${c('Vary: Service-Worker-Navigation-Preload')}. Navigation preload works in Chromium, Firefox and current Safari; the feature check (${c('?.')}) keeps old browsers safe.</p>
<h3>Emergency switch-off</h3>
<p>If a broken worker is in production, ship a ${c('sw.js')} that unregisters itself, and/or send ${c('Clear-Site-Data: "storage"')} on a page response, which removes the origin's service workers and caches.</p>
<div class="mistake"><b>Common mistakes</b><ul><li>Registering ${c('/static/sw.js')} and wondering why it controls nothing.</li><li>Enabling navigation preload but never using ${c('e.preloadResponse')}: the browser downloads each page twice.</li><li>A long ${c('max-age')} on ${c('sw.js')} at the CDN.</li></ul></div>`,
  ex: { l: 'js', c: `// Which pages would a service worker control? (default scope = script folder)
function defaultScope(scriptUrl) {
  const u = new URL(scriptUrl);
  return u.origin + u.pathname.slice(0, u.pathname.lastIndexOf('/') + 1);
}
function controls(scope, pageUrl) { return pageUrl.startsWith(scope); }

const sw = 'https://app.example.com/assets/sw.js';
const scope = defaultScope(sw);
console.log('default scope:', scope);
console.log('/orders controlled?', controls(scope, 'https://app.example.com/orders'));
const widened = 'https://app.example.com/';   // allowed only with Service-Worker-Allowed: /
console.log('with Service-Worker-Allowed: / ->', controls(widened, 'https://app.example.com/orders'));` }, run: true },
]);

/* ================================ FE TOOLING ================================ */
add('fe-tooling', [
{ after: 'build', id: 'source-maps-prod', t: 'Source Maps in Production: Public, Hidden and the SourceMap Header',
  b: `<p>A <b>source map</b> is a JSON file that maps positions in your minified bundle back to the original files, lines and names. With it, an error at ${c('main.3f9a.js:1:48213')} becomes ${c('CheckoutForm.tsx:87')}. The question in production is: who gets to see the maps?</p>
<h3>How the browser finds a map</h3>
<ul><li>A comment at the end of the bundle: ${c('//# sourceMappingURL=main.3f9a.js.map')}.</li>
<li>Or a response header on the bundle: ${c('SourceMap: /maps/main.3f9a.js.map')} (widely available). It keeps the file clean and lets you point to a protected location.</li>
<li>DevTools only downloads maps when DevTools is open, so normal users do not pay for them.</li></ul>
<h3>Three strategies</h3>
${tbl(['Strategy', 'How', 'Trade-off'], [
  ['Public maps', 'Deploy ' + c('.map') + ' files next to bundles with the comment', 'Easy debugging for everyone, including competitors and attackers who can read your original source (and comments)'],
  ['Hidden maps', 'Generate maps but omit the comment; upload them to your error tracker (Sentry, Datadog...) and do not deploy them publicly', 'Readable stack traces in your error tool; nothing public. The common choice'],
  ['No maps', 'Turn them off', 'Smallest effort, painful debugging. Not recommended'],
])}
${pre(`// vite.config.ts
export default { build: { sourcemap: 'hidden' } };   // true | 'inline' | 'hidden'

// webpack
module.exports = { devtool: 'hidden-source-map' };

// angular.json (build options)
"sourceMap": { "scripts": true, "styles": false, "hidden": true }`)}
<h3>Making maps reliable</h3>
<ul><li>Upload maps in CI as part of the release, tagged with the same release or version your app reports. Many tools now use <b>debug IDs</b> embedded in both bundle and map, so matching does not depend on URLs.</li>
<li>Maps contain ${c('sourcesContent')} (your full source code). Treat them like source code: no public bucket.</li>
<li>${c('x_google_ignoreList')} in maps (set by most bundlers for ${c('node_modules')}) tells DevTools to hide framework frames, so stack traces show your code first.</li>
<li>Never use ${c('inline')} maps in production: they embed the whole map in the bundle and make it many times larger.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Uploading maps for one build but deploying another (stack traces point to wrong lines).</li><li>Deleting maps before the error tracker processed them.</li><li>Forgetting that CSS can have source maps too.</li></ul></div>`,
  ex: { l: 'js', c: `// Decode the start of a source map "mappings" string (Base64 VLQ), the format all bundlers use.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decodeVLQ(str) {
  const out = []; let value = 0, shift = 0;
  for (const ch of str) {
    let digit = B64.indexOf(ch);
    const cont = digit & 32; digit &= 31;
    value += digit << shift;
    if (cont) { shift += 5; continue; }
    out.push(value & 1 ? -(value >> 1) : value >> 1);
    value = 0; shift = 0;
  }
  return out;
}
// One segment = [generated column, source file index, original line, original column]
const segment = 'AAgBC';
const [genCol, src, line, col] = decodeVLQ(segment);
console.log({ genCol, sourceIndex: src, originalLine: line + 1, originalColumn: col });` }, run: true },

{ after: 'modules-bundling', id: 'build-tool-landscape', t: 'The Build Tool Landscape: Vite, Rolldown, esbuild, webpack, Rspack, Parcel, Biome',
  b: `<p>Frontend tooling changes fast. You do not need to master every tool, but you should know what each one is for, so you can read a project's config and make sensible choices. The big trend since 2023: tools rewritten in Go and Rust that are 10 to 100 times faster.</p>
<h3>Bundlers and build tools</h3>
${tbl(['Tool', 'What it is', 'Where you meet it'], [
  ['<b>Vite</b>', 'Dev server with native ES modules and fast hot reload, plus a production build. Historically esbuild for dev and Rollup for builds; Vite 8 moves to <b>Rolldown</b> for both (check the docs for your version)', 'Default for new Vue, Svelte, React (without Next.js) and many Angular-adjacent projects; Vitest builds on it'],
  ['<b>Rollup</b>', 'ES-module bundler with excellent tree-shaking', 'Libraries; Vite\'s classic build'],
  ['<b>Rolldown</b>', 'Rust rewrite of Rollup\'s API by the Vite team, built on the Oxc toolchain', 'Inside Vite; can be used directly'],
  ['<b>esbuild</b>', 'Very fast bundler and transpiler written in Go', 'Angular CLI\'s application builder (with Vite as dev server), many CLIs, library builds'],
  ['<b>webpack</b>', 'The long-time standard; huge plugin ecosystem, slower', 'Older React/Angular apps, complex custom builds, Module Federation'],
  ['<b>Rspack</b>', 'Rust bundler with a webpack-compatible API', 'Speeding up big webpack projects without rewriting the config'],
  ['<b>Turbopack</b>', 'Rust bundler by Vercel', 'Next.js (default in recent versions)'],
  ['<b>Parcel</b>', 'Zero-config bundler: point it at an HTML file', 'Prototypes, small sites, teaching'],
  ['<b>SWC</b> / <b>Babel</b>', 'Transpilers (TypeScript/JSX to JavaScript). SWC is Rust and fast; Babel is the older, plugin-rich JS tool', 'Inside Next.js, Rspack, Jest setups'],
])}
<h3>Linters and formatters</h3>
${tbl(['Tool', 'What it is'], [
  ['<b>ESLint</b> + <b>Prettier</b>', 'The classic pair: ESLint finds problems (flat config ' + c('eslint.config.js') + '), Prettier formats'],
  ['<b>Biome</b>', 'One Rust tool that lints and formats JS, TS, JSON and CSS; very fast, small config. Fewer rules and plugins than ESLint'],
  ['<b>Oxlint</b>', 'Rust linter from the Oxc project; often run before ESLint in CI to catch common issues in milliseconds'],
  ['<b>tsc</b>', 'The only full TypeScript type checker. Fast bundlers strip types without checking them, so run ' + c('tsc --noEmit') + ' separately'],
])}
<h3>How to choose</h3>
<ul><li>Use what your framework's CLI uses (Angular CLI, Next.js, Vite templates). Fighting the default costs more than it saves.</li>
<li>For a new non-framework app or library: Vite (apps), Vite library mode or a small Rollup/tsdown setup (libraries).</li>
<li>Stuck on a slow webpack build: try Rspack before a full migration.</li>
<li>Judge tools by: dev start-up and hot reload time, production bundle size, plugin needs, and how active the project is.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Assuming the bundler type-checks your TypeScript.</li><li>Switching tools for speed without measuring where time really goes (often type checking or tests, not bundling).</li><li>Mixing a formatter and a lint rule set that fight over the same style rules.</li></ul></div>`,
  ex: { l: 'js', c: `// A toy "tree-shaking" pass: keep only exports that are imported somewhere.
const modules = {
  'math.js': { exports: ['add', 'sub', 'mul'], imports: [] },
  'format.js': { exports: ['money', 'date'], imports: [['math.js', 'mul']] },
  'main.js': { exports: [], imports: [['math.js', 'add'], ['format.js', 'money']] },
};
const used = new Set();
for (const m of Object.values(modules)) for (const [file, name] of m.imports) used.add(file + ':' + name);
for (const [file, m] of Object.entries(modules)) {
  const kept = m.exports.filter(e => used.has(file + ':' + e));
  const dropped = m.exports.filter(e => !used.has(file + ':' + e));
  if (m.exports.length) console.log(file, 'keep', kept, 'drop', dropped);
}` }, run: true },

{ after: 'fe-tests', id: 'fe-test-tools', t: 'Frontend Testing Tools: Vitest, Jest, Testing Library, Playwright, Cypress, MSW',
  b: `<p>Frontend testing has a layered toolset. Knowing which tool does which job makes it easy to read a project and to answer the common interview question "how do you test a frontend?".</p>
${tbl(['Tool', 'Layer', 'What it does'], [
  ['<b>Vitest</b>', 'Unit and component tests', 'Fast test runner built on Vite; Jest-compatible API (' + c('describe, it, expect, vi.fn()') + '). Runs in Node with jsdom/happy-dom, or in a real browser with Browser Mode'],
  ['<b>Jest</b>', 'Unit and component tests', 'The long-time standard runner with jsdom; still everywhere in older React and Node code. Needs extra setup for ESM and TypeScript'],
  ['<b>Testing Library</b>', 'Component tests', 'Helpers to render components and query them like a user would: ' + c("getByRole('button', { name: 'Save' })") + '. Has React, Angular, Vue and Svelte versions; works with Vitest or Jest'],
  ['<b>MSW</b> (Mock Service Worker)', 'API mocking', 'Intercepts ' + c('fetch') + ' at the network level, in tests (Node) and in the browser during development. The same mocks serve both'],
  ['<b>Playwright</b>', 'End-to-end', 'Drives real Chromium, Firefox and WebKit; auto-waiting, parallel runs, trace viewer, component testing. The most common choice for new projects'],
  ['<b>Cypress</b>', 'End-to-end and component', 'Runs tests inside the browser with a great interactive runner; strong in many existing codebases'],
  ['<b>Storybook</b>', 'Component workshop', 'Develop components in isolation; stories double as interaction, accessibility and visual tests'],
  ['Visual regression (Playwright screenshots, Chromatic, Percy)', 'Visual', 'Compare screenshots to catch CSS breakage'],
  ['<b>axe-core</b>', 'Accessibility', 'Automated accessibility checks inside unit, component or end-to-end tests'],
])}
<h3>A sensible setup</h3>
<ol class="flow"><li><span>Many fast unit and component tests: Vitest (or Jest) + Testing Library + MSW.</span></li><li><span>A small number of end-to-end tests for critical journeys (login, checkout): Playwright.</span></li><li><span>Optional: Storybook with visual and accessibility checks for a design system.</span></li></ol>
${pre(`// Vitest + Testing Library (React example)
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

it('shows a greeting after submit', async () => {
  render(<NameForm />);
  await userEvent.type(screen.getByLabelText('Name'), 'Asha');
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(screen.getByText('Hello, Asha')).toBeTruthy();
});`)}
<div class="mistake"><b>Common mistakes</b><ul><li>Testing implementation details (component state, CSS classes) instead of what the user sees.</li><li>Hundreds of slow end-to-end tests for things a component test could cover.</li><li>Fixed ${c('sleep')} waits in end-to-end tests instead of auto-waiting assertions: flaky tests.</li><li>Assuming jsdom tests prove layout or CSS works; they do not run a real layout engine.</li></ul></div>
<p>The Testing topic covers strategy in depth: <a href="#testing">Testing</a>.</p>`,
  ex: { l: 'js', c: `// A tiny test runner, to show what Vitest or Jest do under the hood.
const results = [];
function it(name, fn) {
  try { fn(); results.push('PASS ' + name); } catch (e) { results.push('FAIL ' + name + ': ' + e.message); }
}
function expect(actual) {
  return { toBe(expected) { if (actual !== expected) throw new Error('expected ' + expected + ', got ' + actual); } };
}
function formatPrice(cents) { return '€' + (cents / 100).toFixed(2); }

it('formats whole euros', () => expect(formatPrice(500)).toBe('€5.00'));
it('formats cents', () => expect(formatPrice(1999)).toBe('€19.99'));
it('fails on purpose', () => expect(formatPrice(1)).toBe('€0.10'));
results.forEach(r => console.log(r));` }, run: true },

{ after: 'runtime-config', id: 'deploy-frontend', t: 'Deploying a Frontend: Static Hosts, SPA Fallback, Cache Headers and Preview Deploys',
  b: `<p>A built single-page app or static site is just files: HTML, JS, CSS, images. Deploying it means putting those files behind a CDN with the right headers. Server-rendered apps (Next.js, Nuxt, SvelteKit, Angular SSR) also need a place to run code.</p>
<h3>Where to host</h3>
${tbl(['Option', 'Good for', 'Notes'], [
  ['GitHub Pages', 'Docs, portfolios, open-source demos', 'Free, static only, no rewrite rules or custom headers'],
  ['Netlify, Vercel, Cloudflare Pages/Workers', 'Most frontend apps', 'Git-connected builds, preview deploys, rewrites, headers, serverless/edge functions for SSR'],
  ['Firebase Hosting, Azure Static Web Apps, AWS Amplify', 'Apps already on that cloud', 'Similar features, integrated with the cloud\'s auth and APIs'],
  ['S3 / Blob storage + CDN (CloudFront, Front Door)', 'Full control, large companies', 'You configure caching, rewrites and HTTPS yourself (often with IaC)'],
  ['Container or Node server', 'SSR apps with custom needs', 'More to operate; see the Docker and Kubernetes topics'],
])}
<h3>SPA fallback</h3>
<p>Client-side routes like ${c('/orders/7')} do not exist as files. If a user reloads that page, the host returns 404 unless you <b>rewrite</b> unknown paths to ${c('index.html')}:</p>
${pre(`# Netlify: public/_redirects
/*    /index.html   200

// Vercel: vercel.json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }`)}
<p>Exclude real asset paths: a missing ${c('/assets/old.js')} must return a real 404, not ${c('index.html')} (which the browser would try to run as JavaScript and fail with "Unexpected token <"). GitHub Pages has no rewrites; use a copy of ${c('index.html')} as ${c('404.html')} or hash-based routing.</p>
<h3>Cache headers</h3>
${tbl(['Files', 'Header', 'Why'], [
  ['Hashed assets (' + c('main.3f9a.js') + ')', c('Cache-Control: public, max-age=31536000, immutable'), 'The name changes when the content changes'],
  [c('index.html') + ' and other HTML', c('Cache-Control: no-cache'), 'Always revalidate so users get the new asset names right after a deploy'],
  [c('sw.js') + ', ' + c('manifest.webmanifest') + ', ' + c('config.json'), c('no-cache') + ' or a short max-age', 'They must update quickly'],
])}
<p>Also keep the <b>previous</b> release's hashed files for a while: users with an old ${c('index.html')} open still request them, and lazy-loaded chunks fail if they are gone.</p>
<h3>Preview deploys and environments</h3>
<ul><li>Most hosts build every pull request to its own URL. Reviewers and QA click a link instead of running the branch locally.</li>
<li>Build-time environment variables (${c('VITE_API_URL')}) are baked into the bundle and public. Never put secrets in them. For one build across environments, load ${c('config.json')} at runtime (see <a href="#fe-tooling-runtime-config">Runtime Configuration</a>).</li>
<li>Custom domains get free HTTPS certificates on all the platforms above. Add security headers (CSP, HSTS) in the host's header config.</li></ul>
<div class="mistake"><b>Common mistakes</b><ul><li>Long cache on ${c('index.html')}: users see the old app for days.</li><li>Rewriting every 404 to ${c('index.html')}, including missing JS chunks.</li><li>Deleting old chunks on deploy, which breaks users who have the app open.</li></ul></div>`,
  ex: { l: 'js', c: `// Decide headers and rewrites for a static SPA host.
function route(path, files) {
  if (files.has(path)) {
    const hashed = /\\.[0-9a-f]{6,}\\.(js|css|woff2|png|svg)$/.test(path);
    return { status: 200, file: path, cache: hashed ? 'public, max-age=31536000, immutable' : 'no-cache' };
  }
  if (/\\.[a-z0-9]+$/i.test(path)) return { status: 404 };          // missing asset: real 404
  return { status: 200, file: '/index.html', cache: 'no-cache' };   // client-side route
}
const files = new Set(['/index.html', '/assets/main.3f9a1c2.js', '/favicon.svg']);
['/assets/main.3f9a1c2.js', '/favicon.svg', '/orders/7', '/assets/old.11aa22b.js']
  .forEach(p => console.log(p, '->', JSON.stringify(route(p, files))));` }, run: true },
]);
})(window.SCHOOL_DEEP = window.SCHOOL_DEEP || {});

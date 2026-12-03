window.SCHOOL_TRACKS = (window.SCHOOL_TRACKS || []).concat([{
id: 'fe', name: 'Frontend', topics: [

/* =================== HTML =================== */
{ id: 'html', name: 'HTML', level: 'beg', blurb: 'The skeleton of every web page: elements, links, forms and meaning.', lessons: [
{ id: 'intro', t: 'HTML Introduction',
  b: `<p><b>HTML</b> (HyperText Markup Language) describes the <b>structure</b> of a web page. It tells the browser "this is a heading, this is a paragraph, this is a button".</p>
<div class="life"><b>Real-life example</b><p>HTML is the skeleton of a body. CSS is the skin and clothes. JavaScript is the muscles that make it move.</p></div>
<ul><li>A page is made of <b>elements</b>, written with <b>tags</b> like <code>&lt;h1&gt;</code> and <code>&lt;/h1&gt;</code>.</li><li>The browser reads the HTML from top to bottom and builds the <b>DOM</b>, a tree of elements.</li></ul>`,
  ex: { l: 'html', c: `
<!-- A tiny page -->
<h1>Hello, world!</h1>
<p>This is my first paragraph.</p>
<button>Click me</button>` }, run: true,
  x: { q: 'Which tag makes the biggest heading? Type it with angle brackets.', a: ['<h1>', 'h1'], h: 'Headings go from h1 (biggest) to h6.' } },

{ id: 'elements', t: 'Elements and Attributes',
  b: `<p>An <b>element</b> has an opening tag, content, and a closing tag. <b>Attributes</b> add extra information inside the opening tag.</p>
<ul><li><code>&lt;a href="..."&gt;</code>: <code>href</code> is an attribute that says where the link goes.</li><li><code>id</code> must be unique on the page. <code>class</code> can be shared by many elements.</li><li>Some elements have no closing tag, like <code>&lt;img&gt;</code> and <code>&lt;input&gt;</code>.</li></ul>
<div class="life"><b>Real-life example</b><p>An element is a box. Attributes are the labels stuck on the box: "fragile", "this side up".</p></div>`,
  ex: { l: 'html', c: `
<p id="intro" class="lead">Our app helps teams track their work.</p>
<a href="https://developer.mozilla.org" target="_blank">Learn more on MDN</a>
<img src="https://placehold.co/160x60" alt="A grey placeholder image">` }, run: true,
  x: { q: 'Which attribute gives an image a text description for screen readers?', a: ['alt'], h: 'It starts with "a" and has three letters.' } },

{ id: 'lists-tables', t: 'Lists and Tables',
  b: `<p>Use <code>&lt;ul&gt;</code> for a bullet list, <code>&lt;ol&gt;</code> for a numbered list, and <code>&lt;li&gt;</code> for each item.</p>
<p>Tables show data in rows and columns: <code>&lt;table&gt;</code>, <code>&lt;tr&gt;</code> (row), <code>&lt;th&gt;</code> (header cell), <code>&lt;td&gt;</code> (data cell).</p>
<p><b>Rule:</b> use tables only for real data, never for page layout.</p>`,
  ex: { l: 'html', c: `
<h3>My tasks</h3>
<ol>
  <li>Review claim</li>
  <li>Approve payment</li>
</ol>
<table border="1" cellpadding="6">
  <tr><th>Task</th><th>Status</th></tr>
  <tr><td>Review claim</td><td>Done</td></tr>
  <tr><td>Approve payment</td><td>Pending</td></tr>
</table>` }, run: true,
  x: { q: 'Which tag creates one row in a table?', a: ['<tr>', 'tr'], h: 'Short for "table row".' } },

{ id: 'forms', t: 'HTML Forms',
  b: `<p>Forms collect input from users. Each input needs a <code>&lt;label&gt;</code> linked by <code>for</code> and <code>id</code>, so screen readers know what it is.</p>
<ul><li>Input types: <code>text</code>, <code>email</code>, <code>number</code>, <code>date</code>, <code>checkbox</code>, <code>password</code>.</li><li><code>required</code>, <code>min</code>, <code>maxlength</code> give free browser validation.</li><li>The browser check is for comfort only. The server must check again (see Backend → Security).</li></ul>`,
  ex: { l: 'html', c: `
<form onsubmit="event.preventDefault(); alertBox.textContent = 'Saved: ' + listName.value">
  <label for="listName">List name</label><br>
  <input id="listName" required maxlength="40">
  <button type="submit">Save</button>
</form>
<p id="alertBox"></p>` }, run: true,
  x: { q: 'Which attribute makes an input mandatory?', a: ['required'], h: 'The field is "re..."' } },

{ id: 'semantic', t: 'Semantic HTML and Accessibility',
  b: `<p><b>Semantic</b> tags describe meaning: <code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;section&gt;</code>, <code>&lt;article&gt;</code>, <code>&lt;footer&gt;</code>, <code>&lt;button&gt;</code>.</p>
<ul><li>Screen readers and search engines understand semantic pages better.</li><li>A clickable thing should be a <code>&lt;button&gt;</code> or <code>&lt;a&gt;</code>, never a <code>&lt;div&gt;</code> with a click handler. Buttons work with the keyboard for free.</li><li>Every image needs <code>alt</code>. Every input needs a label.</li></ul>
<div class="life"><b>Real-life example</b><p>Signs in a building: "Exit", "Lift", "Toilets". A blind visitor uses the same signs in braille. Semantic HTML is the braille.</p></div>`,
  ex: { l: 'html', c: `
<header><h1>Case 1042</h1></header>
<nav><a href="#">Overview</a> | <a href="#">Tasks</a></nav>
<main>
  <section>
    <h2>Tasks</h2>
    <button type="button">Assign to me</button>
  </section>
</main>
<footer>Updated today</footer>` }, run: true,
  x: { q: 'Which element should you use for a clickable action instead of a div?', a: ['<button>', 'button'], h: 'It gets keyboard support for free.' } }
]},

/* =================== CSS =================== */
{ id: 'css', name: 'CSS', level: 'beg', blurb: 'Colours, spacing and layout: Flexbox, Grid, responsive design and tokens.', lessons: [
{ id: 'intro', t: 'CSS Introduction',
  b: `<p><b>CSS</b> (Cascading Style Sheets) decides how HTML looks: colours, fonts, spacing and layout.</p>
<p>A CSS <b>rule</b> = a <b>selector</b> (which elements) + <b>declarations</b> (property: value).</p>
<p><b>Cascading</b> means several rules can hit the same element. The more specific rule wins; if equal, the later one wins.</p>`,
  ex: { l: 'html', c: `
<style>
  h1 { color: teal; font-family: sans-serif; }
  .note { background: #fff4d6; padding: 8px; border-radius: 6px; }
</style>
<h1>Styled heading</h1>
<p class="note">This paragraph has the class "note".</p>` }, run: true,
  x: { q: 'In <code>h1 { color: teal; }</code>, what is <code>h1</code> called?', a: ['selector', 'the selector'], h: 'It selects which elements the rule applies to.' } },

{ id: 'selectors', t: 'Selectors and Specificity',
  b: `<div class="tw"><table><tr><th>Selector</th><th>Matches</th></tr>
<tr><td><code>p</code></td><td>Every paragraph</td></tr><tr><td><code>.card</code></td><td>Elements with class card</td></tr><tr><td><code>#main</code></td><td>The element with id main</td></tr>
<tr><td><code>.card p</code></td><td>Paragraphs inside a card</td></tr><tr><td><code>button:hover</code></td><td>A button under the mouse</td></tr><tr><td><code>input:focus-visible</code></td><td>Keyboard-focused input</td></tr></table></div>
<p><b>Specificity</b>: id beats class, class beats tag. Avoid ids and <code>!important</code> for styling; they make CSS hard to override later.</p>`,
  ex: { l: 'html', c: `
<style>
  p { color: gray; }
  .important { color: crimson; }
  button:hover { background: gold; }
</style>
<p>Normal paragraph</p>
<p class="important">Class beats tag, so I am red.</p>
<button>Hover me</button>` }, run: true,
  x: { q: 'Which selector matches an element with class "card"?', a: ['.card'], h: 'Classes start with a dot.' } },

{ id: 'box', t: 'The Box Model',
  b: `<p>Every element is a box with four layers, from inside out: <b>content</b>, <b>padding</b>, <b>border</b>, <b>margin</b>.</p>
<div class="life"><b>Real-life example</b><p>A framed photo. The photo is the content, the white mat is padding, the frame is the border, and the space on the wall between frames is margin.</p></div>
<p>Always set <code>box-sizing: border-box</code>, so width includes padding and border. It makes sizes predictable.</p>`,
  ex: { l: 'html', c: `
<style>
  * { box-sizing: border-box; }
  .box { width: 200px; padding: 16px; border: 4px solid teal; margin: 20px; background: #e8f6f2; }
</style>
<div class="box">Content area. Total width stays 200px.</div>` }, run: true,
  x: { q: 'Which layer is the space between the content and the border?', a: ['padding'], h: 'It is inside the border.' } },

{ id: 'flexbox', t: 'Flexbox',
  b: `<p><b>Flexbox</b> lays items out in one direction: a row or a column.</p>
<ul><li><code>display: flex</code> on the parent.</li><li><code>justify-content</code>: spacing along the main direction.</li><li><code>align-items</code>: alignment across it.</li><li><code>gap</code>: space between items. Prefer it over margins.</li><li><code>flex-wrap: wrap</code>: let items move to the next line on small screens.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .toolbar { display: flex; gap: 8px; align-items: center; justify-content: space-between; padding: 8px; background: #eef2f1; }
  .toolbar .actions { display: flex; gap: 8px; }
</style>
<div class="toolbar">
  <strong>Custom lists</strong>
  <div class="actions"><button>Import</button><button>New list</button></div>
</div>` }, run: true,
  x: { q: 'Which property puts space between flex items without margins?', a: ['gap'], h: 'Three letters.' } },

{ id: 'grid', t: 'CSS Grid',
  b: `<p><b>Grid</b> lays items out in two directions: rows and columns at the same time.</p>
<ul><li><code>grid-template-columns: 240px 1fr</code>: a fixed sidebar and a flexible main area.</li><li><code>repeat(auto-fill, minmax(200px, 1fr))</code>: as many cards as fit.</li><li><code>fr</code> means "one share of the free space".</li></ul>
<p><b>Flexbox or Grid?</b> One direction (a toolbar) → Flexbox. Two directions (a page layout, a card grid) → Grid.</p>`,
  ex: { l: 'html', c: `
<style>
  .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
  .cards div { background: #e8f6f2; padding: 16px; border-radius: 6px; }
</style>
<div class="cards">
  <div>Docker</div><div>Kubernetes</div><div>Helm</div><div>Jenkins</div><div>Azure</div>
</div>` }, run: true,
  x: { q: 'Which unit means "one share of the free space" in Grid?', a: ['fr', '1fr'], h: 'Two letters, short for fraction.' } },

{ id: 'responsive', t: 'Responsive Design',
  b: `<p>A responsive page works on phones, tablets and desktops.</p>
<ul><li>Use relative units: <code>%</code>, <code>rem</code>, <code>fr</code>, <code>vw</code>.</li><li><b>Media queries</b> change styles at a screen width.</li><li>Design for small screens first, then add rules for bigger ones.</li></ul>`,
  ex: { l: 'html', c: `
<style>
  .layout { display: grid; grid-template-columns: 1fr; gap: 10px; }
  .layout > div { background: #eef2f1; padding: 12px; }
  @media (min-width: 600px) {
    .layout { grid-template-columns: 200px 1fr; }
  }
</style>
<div class="layout"><div>Sidebar</div><div>Main content. Make the window narrow to see it stack.</div></div>` }, run: true,
  x: { q: 'Which CSS feature applies rules only at certain screen sizes? (two words)', a: ['media query', 'media queries', '@media'], h: 'It starts with @media.' } },

{ id: 'variables', t: 'CSS Variables and Design Tokens',
  b: `<p><b>Custom properties</b> (CSS variables) store a value once and reuse it: <code>--accent: teal;</code> then <code>color: var(--accent)</code>.</p>
<p><b>Design tokens</b> are named variables for colours, sizes and spacing that a whole product shares. Change the token, and every screen changes.</p>
<p>Dark mode is just a second set of token values.</p>`,
  ex: { l: 'html', c: `
<style>
  :root { --bg: #ffffff; --text: #14201c; --accent: #0e7a5f; }
  .dark { --bg: #14201c; --text: #e3ebe7; --accent: #43c59b; }
  .panel { background: var(--bg); color: var(--text); padding: 12px; border: 2px solid var(--accent); margin: 6px 0; }
</style>
<div class="panel">Light panel</div>
<div class="panel dark">Dark panel: same CSS, different tokens</div>` }, run: true,
  x: { q: 'How do you read a CSS variable called --accent? Write the function.', a: ['var(--accent)'], h: 'var(...)' } }
]},

/* =================== JAVASCRIPT =================== */
{ id: 'js', name: 'JavaScript', level: 'beg', blurb: 'The language of the browser and of Node: values, functions, DOM and async.', lessons: [
{ id: 'intro', t: 'JavaScript Introduction',
  b: `<p><b>JavaScript</b> makes pages interactive. It also runs on servers through Node.js, so one language covers frontend and backend.</p>
<p><code>console.log()</code> prints a value. You will use it all the time to see what your code is doing. In the Try-it editor, the output appears on the right.</p>`,
  ex: { l: 'js', c: `
console.log("Hello from JavaScript");
console.log(2 + 3);
console.log("Tasks".length);` }, run: true,
  x: { q: 'Which function prints a value to the console?', a: ['console.log', 'console.log()'], h: 'console.___' } },

{ id: 'variables', t: 'Variables and Types',
  b: `<ul><li><code>const</code>: a value you will not reassign. Use it by default.</li><li><code>let</code>: a value that changes.</li><li>Avoid <code>var</code>; it has confusing scope rules.</li></ul>
<p>Main types: <b>string</b>, <b>number</b>, <b>boolean</b>, <b>null</b>, <b>undefined</b>, <b>object</b>, <b>array</b>.</p>
<p>Use <code>===</code> to compare. <code>==</code> converts types and surprises you: <code>"0" == 0</code> is true.</p>`,
  ex: { l: 'js', c: `
const name = "Custom list";
let count = 1;
count = count + 1;
const active = true;
console.log(name, count, active);
console.log(typeof name, typeof count, typeof active);
console.log("0" == 0, "0" === 0);` }, run: true,
  x: { q: 'Which keyword declares a variable that cannot be reassigned?', a: ['const'], h: 'Short for constant.' } },

{ id: 'functions', t: 'Functions',
  b: `<p>A <b>function</b> is a reusable block of code. It takes <b>parameters</b> and <b>returns</b> a value.</p>
<p>Arrow functions are a shorter way to write small functions: <code>(a, b) =&gt; a + b</code>.</p>
<div class="life"><b>Real-life example</b><p>A coffee machine. Put in beans and water (parameters), press the button, get coffee (return value). Same machine, any number of cups.</p></div>`,
  ex: { l: 'js', c: `
function greet(user) {
  return "Hello, " + user + "!";
}
const add = (a, b) => a + b;

console.log(greet("Asha"));
console.log(add(2, 40));` }, run: true,
  x: { q: 'Which keyword sends a value back out of a function?', a: ['return'], h: 'r-e-t-...' } },

{ id: 'arrays-objects', t: 'Arrays and Objects',
  b: `<p>An <b>array</b> is an ordered list: <code>[1, 2, 3]</code>. An <b>object</b> is a set of named values: <code>{ id: 7, name: "Claims" }</code>.</p>
<p>The array methods you will use most:</p>
<ul><li><code>map</code>: change every item.</li><li><code>filter</code>: keep some items.</li><li><code>find</code>: get the first match.</li><li><code>reduce</code>: turn a list into one value.</li></ul>`,
  ex: { l: 'js', c: `
const tasks = [
  { id: 1, title: "Review claim", done: true },
  { id: 2, title: "Approve payment", done: false },
  { id: 3, title: "Notify customer", done: false }
];
const open = tasks.filter(t => !t.done);
const titles = open.map(t => t.title);
console.log(titles);
console.log(tasks.find(t => t.id === 2).title);
console.log("Open count:", tasks.reduce((n, t) => n + (t.done ? 0 : 1), 0));` }, run: true,
  x: { q: 'Which array method keeps only items that pass a test?', a: ['filter', 'filter()'], h: 'Like a coffee filter.' } },

{ id: 'dom', t: 'DOM and Events',
  b: `<p>The <b>DOM</b> is the page as a tree of objects. JavaScript can find elements, change them, and react to <b>events</b> like clicks.</p>
<ul><li><code>document.querySelector(".x")</code> finds an element.</li><li><code>el.textContent = "..."</code> changes its text.</li><li><code>el.addEventListener("click", fn)</code> runs code on click.</li></ul>
<p>Angular does most DOM work for you, but it is the same idea underneath.</p>`,
  ex: { l: 'html', c: `
<button id="btn">Clicked 0 times</button>
<script>
  let n = 0;
  const btn = document.querySelector("#btn");
  btn.addEventListener("click", () => {
    n++;
    btn.textContent = "Clicked " + n + " times";
  });
</script>` }, run: true,
  x: { q: 'Which method attaches a click handler to an element?', a: ['addEventListener', 'addeventlistener'], h: 'add...Listener' } },

{ id: 'async', t: 'Async: Promises and async/await',
  b: `<p>Some work takes time: a network call, a database query. JavaScript does not wait; it continues and comes back when the result is ready. That is <b>asynchronous</b> code.</p>
<ul><li>A <b>Promise</b> is a value that will arrive later (or fail).</li><li><code>await</code> pauses an <code>async</code> function until the promise settles.</li><li>Wrap awaits in <code>try/catch</code> to handle errors.</li></ul>
<div class="life"><b>Real-life example</b><p>Ordering food with a buzzer. You don't stand at the counter; you get a buzzer (the promise) and do other things until it buzzes.</p></div>`,
  ex: { l: 'js', c: `
function fetchTask(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => id > 0 ? resolve({ id, title: "Review claim" }) : reject(new Error("Bad id")), 500);
  });
}
async function main() {
  console.log("Loading...");
  try {
    const task = await fetchTask(1);
    console.log("Got:", task);
    await fetchTask(-1);
  } catch (err) {
    console.log("Failed:", err.message);
  }
}
main();` }, run: true,
  x: { q: 'Which keyword pauses an async function until a promise is done?', a: ['await'], h: 'You "a-wait" for it.' } },

{ id: 'json-fetch', t: 'JSON and fetch',
  b: `<p><b>JSON</b> is text that looks like JavaScript objects. It is how the browser and the server send data to each other.</p>
<ul><li><code>JSON.stringify(obj)</code>: object → text.</li><li><code>JSON.parse(text)</code>: text → object.</li><li><code>fetch(url)</code> makes an HTTP request and returns a promise.</li></ul>`,
  ex: { l: 'js', c: `
const list = { name: "VIP customers", projectId: "p-42" };
const body = JSON.stringify(list);
console.log("Sent over the wire:", body);
console.log("Parsed back:", JSON.parse(body).name);

// A real call would look like this:
// const res = await fetch("/api/custom-list/create", {
//   method: "POST",
//   headers: { "Content-Type": "application/json" },
//   body
// });` }, run: true,
  x: { q: 'Which method turns an object into a JSON string?', a: ['JSON.stringify', 'json.stringify', 'JSON.stringify()'], h: 'JSON.s...' } },

{ id: 'modules', t: 'Modules',
  b: `<p>A <b>module</b> is a file that shares code with <code>export</code> and uses other files' code with <code>import</code>.</p>
<ul><li>Named export: <code>export function add() {}</code> → <code>import { add } from './math'</code>.</li><li>Packages from npm are imported by name: <code>import { Injectable } from '@angular/core'</code>.</li></ul>`,
  ex: { l: 'ts', c: `
// math.ts
export function add(a: number, b: number) { return a + b; }

// app.ts
import { add } from './math';
console.log(add(1, 2));` },
  x: { q: 'Which keyword makes a function available to other files?', a: ['export'], h: 'The opposite of import.' } }
]},

/* =================== WEB & HTTP =================== */
{ id: 'web', name: 'Web & HTTP', level: 'beg', blurb: 'How browsers and servers talk: requests, status codes, cookies, CORS and live updates.', lessons: [
{ id: 'how', t: 'How the Web Works',
  b: `<ol><li>You type a URL. <b>DNS</b> turns the name into an IP address.</li><li>The browser opens a connection (with <b>TLS</b> for https).</li><li>It sends an <b>HTTP request</b>.</li><li>The server sends an <b>HTTP response</b>: HTML, JSON, images.</li><li>The browser renders the page and makes more requests for CSS, JS and data.</li></ol>
<div class="life"><b>Real-life example</b><p>DNS is the phone book. HTTP is the conversation. TLS is speaking in a code only you two understand.</p></div>`,
  ex: { l: 'http', c: `
GET /api/custom-list?projectId=p-42 HTTP/1.1
Host: tasks.example.com
Cookie: session=abc123
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json

[{ "id": 7, "name": "VIP customers" }]` },
  x: { q: 'What turns a domain name into an IP address? (3 letters)', a: ['dns'], h: 'The internet phone book.' } },

{ id: 'methods', t: 'HTTP Methods and Status Codes',
  b: `<div class="tw"><table><tr><th>Method</th><th>Use</th></tr><tr><td>GET</td><td>Read. Must never change data.</td></tr><tr><td>POST</td><td>Create</td></tr><tr><td>PUT / PATCH</td><td>Replace / partly update</td></tr><tr><td>DELETE</td><td>Remove</td></tr></table></div>
<div class="tw"><table><tr><th>Code</th><th>Meaning</th></tr><tr><td>200 / 201 / 204</td><td>OK / Created / No content</td></tr><tr><td>400</td><td>Bad input</td></tr><tr><td>401</td><td>Not logged in</td></tr><tr><td>403</td><td>Logged in but not allowed</td></tr><tr><td>404</td><td>Not found</td></tr><tr><td>409</td><td>Conflict (duplicate)</td></tr><tr><td>500</td><td>Server bug</td></tr><tr><td>502 / 503 / 504</td><td>Gateway problem, service down, timeout</td></tr></table></div>`,
  x: { q: 'Which status code means "logged in, but not allowed"?', a: ['403'], h: 'Forbidden.' } },

{ id: 'headers', t: 'Headers, Cookies and CORS',
  b: `<ul><li><b>Headers</b> are key-value notes on a request or response: <code>Content-Type</code>, <code>Authorization</code>, <code>Cookie</code>.</li><li><b>Cookies</b> are small values the browser stores and sends back automatically. <code>HttpOnly</code> cookies can't be read by JavaScript, which protects sessions from XSS.</li><li><b>CORS</b> is the browser's rule that a page from site A can't read responses from site B unless B allows it.</li></ul>`,
  ex: { l: 'http', c: `
HTTP/1.1 200 OK
Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax
Access-Control-Allow-Origin: https://tasks.example.com
Access-Control-Allow-Credentials: true` },
  x: { q: 'Which cookie flag hides a cookie from JavaScript?', a: ['httponly'], h: 'Http...' } },

{ id: 'rest', t: 'REST APIs',
  b: `<p><b>REST</b> is a style of API where URLs name <b>resources</b> (nouns) and HTTP methods say what to do (verbs).</p>
<div class="tw"><table><tr><th>Request</th><th>Meaning</th></tr><tr><td>GET /lists</td><td>All lists</td></tr><tr><td>GET /lists/7</td><td>List 7</td></tr><tr><td>POST /lists</td><td>Create a list</td></tr><tr><td>PATCH /lists/7</td><td>Change list 7</td></tr><tr><td>DELETE /lists/7</td><td>Delete list 7</td></tr></table></div>
<p>More in Backend → API Design.</p>`,
  x: { q: 'In REST, should a URL be a noun or a verb?', a: ['noun', 'a noun'], h: 'It names a resource.' } },

{ id: 'live', t: 'SSE and WebSockets',
  b: `<p>Normal HTTP is "ask once, get one answer". For live updates:</p>
<ul><li><b>SSE</b> (Server-Sent Events): the server keeps sending messages down one connection. One direction only. Simple, works over normal HTTP.</li><li><b>WebSocket</b>: a two-way channel. Good for chat and games.</li><li><b>Polling</b>: ask again every few seconds. Simple but wasteful.</li></ul>`,
  ex: { l: 'ts', c: `
const source = new EventSource('/api/notifications/stream', { withCredentials: true });
source.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Live update', data);
};` },
  x: { q: 'Which browser class opens a Server-Sent Events connection?', a: ['EventSource', 'eventsource'], h: 'Event...' } },

{ id: 'devtools', t: 'Browser DevTools',
  b: `<p>DevTools is your X-ray. Open it with F12 or Cmd+Option+I.</p>
<ul><li><b>Elements</b>: see and edit HTML and CSS live.</li><li><b>Console</b>: errors and logs.</li><li><b>Network</b>: every request, its status, timing, headers and body. Right-click → <b>Copy as cURL</b> to replay it in the terminal.</li><li><b>Application</b>: cookies and storage.</li><li><b>Performance</b>: why the page is slow.</li></ul>`,
  x: { q: 'Which DevTools tab shows every HTTP request?', a: ['network'], h: 'It is about the net...' } }
]},

/* =================== TYPESCRIPT =================== */
{ id: 'ts', name: 'TypeScript', level: 'int', blurb: 'JavaScript with types: interfaces, unions, generics and decorators.', lessons: [
{ id: 'why', t: 'Why TypeScript',
  b: `<p><b>TypeScript</b> is JavaScript plus <b>types</b>. You say what shape your data has, and the compiler catches mistakes before the code runs.</p>
<div class="life"><b>Real-life example</b><p>A plug and a socket. The shape stops you from plugging a kettle into a phone charger. Types stop you from passing a string where a number belongs.</p></div>
<p>The browser and Node run JavaScript, so TypeScript is <b>compiled</b> to JavaScript first. Types disappear at runtime.</p>`,
  ex: { l: 'ts', c: `
function total(prices: number[]): number {
  return prices.reduce((a, b) => a + b, 0);
}
total([10, 20]);      // OK
total(["10", "20"]);  // Error: string is not assignable to number` },
  x: { q: 'Do TypeScript types exist when the code runs? (yes/no)', a: ['no'], h: 'They are removed when compiling.' } },

{ id: 'types', t: 'Types and Interfaces',
  b: `<p>Basic types: <code>string</code>, <code>number</code>, <code>boolean</code>, <code>string[]</code>, <code>Record&lt;string, number&gt;</code>.</p>
<p>An <b>interface</b> or <b>type</b> describes an object's shape. <code>?</code> marks an optional field.</p>`,
  ex: { l: 'ts', c: `
interface CustomList {
  id: string;
  name: string;
  projectId: string;
  description?: string;   // optional
}

const list: CustomList = { id: "1", name: "VIP", projectId: "p-42" };` },
  x: { q: 'Which symbol after a field name makes it optional?', a: ['?'], h: 'A question mark.' } },

{ id: 'unions', t: 'Unions and Narrowing',
  b: `<p>A <b>union</b> says a value can be one of several types: <code>'draft' | 'published'</code>.</p>
<p><b>Narrowing</b> is checking which one you have, so TypeScript knows inside the <code>if</code>.</p>
<p>Turn on <code>strict</code> mode, so <code>null</code> and <code>undefined</code> must be handled.</p>`,
  ex: { l: 'ts', c: `
type Status = 'open' | 'assigned' | 'done';

function label(s: Status): string {
  switch (s) {
    case 'open': return 'Waiting';
    case 'assigned': return 'In progress';
    case 'done': return 'Finished';
  }
}

function len(x: string | null) {
  if (x === null) return 0;   // narrowed
  return x.length;            // x is string here
}` },
  x: { q: 'Which symbol joins types into a union?', a: ['|'], h: 'A vertical bar.' } },

{ id: 'generics', t: 'Generics',
  b: `<p><b>Generics</b> are type parameters. They let one function or class work with many types and still stay safe.</p>
<p>You use them every day: <code>Array&lt;string&gt;</code>, <code>Promise&lt;User&gt;</code>, <code>Observable&lt;Task[]&gt;</code>, <code>Repository&lt;Entity&gt;</code>.</p>`,
  ex: { l: 'ts', c: `
function first<T>(items: T[]): T | undefined {
  return items[0];
}
const n = first([1, 2, 3]);        // number | undefined
const s = first(['a', 'b']);       // string | undefined

interface Page<T> { items: T[]; total: number; }
const page: Page<{ id: string }> = { items: [{ id: '1' }], total: 1 };` },
  x: { q: 'In <code>Promise&lt;User&gt;</code>, what is <code>User</code> called? (type ...)', a: ['type parameter', 'type argument', 'generic', 'parameter', 'argument'], h: 'A type ___meter / ___ument.' } },

{ id: 'classes', t: 'Classes and Decorators',
  b: `<p>A <b>class</b> bundles data and methods. <code>private</code> and <code>readonly</code> protect fields.</p>
<p>A <b>decorator</b> is a function written with <code>@</code> that adds behaviour or metadata. Angular and NestJS are built on them: <code>@Component</code>, <code>@Injectable</code>, <code>@Controller</code>, <code>@IsString</code>.</p>`,
  ex: { l: 'ts', c: `
@Injectable({ providedIn: 'root' })
export class ListService {
  private readonly http = inject(HttpClient);

  load(projectId: string) {
    return this.http.get<CustomList[]>('/api/custom-list', { params: { projectId } });
  }
}` },
  x: { q: 'Which symbol starts a decorator?', a: ['@'], h: 'The "at" sign.' } },

{ id: 'tsconfig', t: 'tsconfig and Strict Mode',
  b: `<p><code>tsconfig.json</code> controls the compiler. The most important settings:</p>
<ul><li><code>"strict": true</code>: turns on all the safety checks.</li><li><code>paths</code>: short import names for folders.</li><li><code>target</code>: which JavaScript version to output.</li></ul>
<p>Avoid <code>any</code> and <code>as</code> casts. They switch the checker off and hide real bugs.</p>`,
  ex: { l: 'json', c: `
{
  "compilerOptions": {
    "strict": true,
    "target": "ES2022",
    "paths": { "@app/platform": ["libs/platform/src/index.ts"] }
  }
}` },
  x: { q: 'Which compiler option turns on all strict checks?', a: ['strict', '"strict": true', 'strict: true'], h: 'One word.' } }
]},

/* =================== ANGULAR =================== */
{ id: 'angular', name: 'Angular', level: 'int', blurb: 'Components, signals, control flow, services, routing, HTTP and forms.', lessons: [
{ id: 'intro', t: 'Angular Introduction',
  b: `<p><b>Angular</b> is a framework for building large web apps. An app is a tree of <b>components</b>, with <b>services</b> for shared logic and a <b>router</b> for pages.</p>
<ul><li>Generate code with the CLI: <code>ng generate component task-list</code>.</li><li>Run locally: <code>ng serve</code>. Build: <code>ng build</code>. Test: <code>ng test</code>.</li></ul>`,
  ex: { l: 'bash', c: `
bun run ng serve web
bun run ng build web --configuration=development
bun run ng test web --watch=false` },
  x: { q: 'Which CLI command starts the dev server? (two words)', a: ['ng serve'], h: 'ng s...' } },

{ id: 'components', t: 'Components and Templates',
  b: `<p>A <b>component</b> = a TypeScript class + an HTML template + styles. It owns one piece of the screen.</p>
<ul><li><code>{{ value }}</code>: show a value.</li><li><code>[prop]="expr"</code>: bind a property.</li><li><code>(event)="handler()"</code>: listen to an event.</li><li><code>input()</code> and <code>output()</code>: talk to the parent.</li></ul>`,
  ex: { l: 'ts', c: `
@Component({
  selector: 'app-list-card',
  template: \`
    <h3>{{ name() }}</h3>
    <button (click)="open.emit(id())">Open</button>
  \`,
})
export class ListCardComponent {
  id = input.required<string>();
  name = input.required<string>();
  open = output<string>();
}` },
  x: { q: 'Which syntax listens to a DOM event in a template: (click) or [click]?', a: ['(click)'], h: 'Events use round brackets.' } },

{ id: 'signals', t: 'Signals',
  b: `<p>A <b>signal</b> is a value that tells Angular when it changes, so only the parts of the screen that use it update.</p>
<ul><li><code>signal(0)</code>: a writable value. Read with <code>count()</code>, change with <code>.set()</code> or <code>.update()</code>.</li><li><code>computed()</code>: a value derived from other signals.</li><li><code>effect()</code>: run side effects when signals change. Use rarely.</li></ul>
<div class="life"><b>Real-life example</b><p>A spreadsheet. Change cell A1, and every formula that uses A1 updates by itself.</p></div>`,
  ex: { l: 'ts', c: `
export class TaskCounter {
  tasks = signal<Task[]>([]);
  openCount = computed(() => this.tasks().filter(t => !t.done).length);

  add(task: Task) {
    this.tasks.update(list => [...list, task]);
  }
}` },
  x: { q: 'Which function creates a signal derived from other signals?', a: ['computed', 'computed()'], h: 'It computes.' } },

{ id: 'control-flow', t: 'Control Flow: @if and @for',
  b: `<p>Templates use built-in blocks:</p>
<ul><li><code>@if (cond) { } @else { }</code></li><li><code>@for (item of items(); track item.id) { } @empty { }</code></li><li><code>@switch</code> / <code>@case</code></li><li><code>@defer</code>: load a heavy part later.</li></ul>
<p><code>track</code> must be a stable id, so Angular can reuse rows instead of rebuilding them.</p>`,
  ex: { l: 'html', c: `
@if (loading()) {
  <p>Loading lists…</p>
} @else {
  <ul>
    @for (list of lists(); track list.id) {
      <li>{{ list.name }}</li>
    } @empty {
      <li>No lists yet.</li>
    }
  </ul>
}` },
  x: { q: 'Which keyword gives @for a stable identity for each row?', a: ['track'], h: 'You "track" each item.' } },

{ id: 'services', t: 'Services and Dependency Injection',
  b: `<p>A <b>service</b> holds logic or data that many components share: API calls, state, helpers.</p>
<p><b>Dependency injection</b> (DI) means a class asks for what it needs, and Angular hands it in. You don't create services with <code>new</code>.</p>
<div class="life"><b>Real-life example</b><p>A hotel guest asks reception for towels. They don't build towels; the hotel provides them.</p></div>
<p>Components should not call <code>HttpClient</code> directly. Put API calls in a service.</p>`,
  ex: { l: 'ts', c: `
@Injectable({ providedIn: 'root' })
export class CustomListApi {
  private http = inject(HttpClient);
  create(body: { name: string; projectId: string }) {
    return this.http.post<CustomList>('/api/custom-list/create', body);
  }
}

export class ListPage {
  private api = inject(CustomListApi);
}` },
  x: { q: 'Which function asks Angular for a dependency inside a class field?', a: ['inject', 'inject()'], h: 'in...' } },

{ id: 'routing', t: 'Routing and Guards',
  b: `<p>The <b>router</b> maps URLs to components. <b>Lazy loading</b> loads a feature's code only when the user visits it.</p>
<p>A <b>guard</b> decides if navigation is allowed, for example "only users with permission X".</p>
<p>Remember: frontend guards are for user experience. The backend must still check every request.</p>`,
  ex: { l: 'ts', c: `
export const routes: Routes = [
  { path: '', component: HomePage },
  {
    path: 'lists',
    canActivate: [permissionGuard('custom-lists:read')],
    loadComponent: () => import('./lists/lists.page').then(m => m.ListsPage),
  },
];` },
  x: { q: 'Which route property loads a standalone component lazily?', a: ['loadComponent'], h: 'load...' } },

{ id: 'http', t: 'HttpClient and Interceptors',
  b: `<p><code>HttpClient</code> makes requests and returns Observables. An <b>interceptor</b> runs on every request and response: add headers, handle 401, show errors.</p>`,
  ex: { l: 'ts', c: `
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const withCookies = req.clone({ withCredentials: true });
  return next(withCookies).pipe(
    catchError(err => {
      if (err.status === 401) redirectToLogin();
      return throwError(() => err);
    })
  );
};` },
  x: { q: 'Which request option makes the browser send cookies?', a: ['withCredentials', 'withcredentials: true', 'withCredentials: true'], h: 'with...' } },

{ id: 'forms', t: 'Reactive Forms',
  b: `<p><b>Reactive forms</b> describe the form in TypeScript: controls, validators and value.</p>
<ul><li><code>FormGroup</code>, <code>FormControl</code>, <code>Validators.required</code>.</li><li>Disable the Save button while invalid or saving.</li><li>Always handle the error case of a save.</li></ul>`,
  ex: { l: 'ts', c: `
form = new FormGroup({
  name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(40)] }),
});

save() {
  if (this.form.invalid) return;
  this.api.create({ ...this.form.getRawValue(), projectId: this.projectId }).subscribe({
    next: () => this.toast.success('List created'),
    error: () => this.toast.error('Could not create the list. Try again.'),
  });
}` },
  x: { q: 'Which built-in validator makes a field mandatory?', a: ['Validators.required', 'required'], h: 'Validators.r...' } }
]},

/* =================== RXJS =================== */
{ id: 'rxjs', name: 'RxJS', level: 'int', blurb: 'Streams of values over time: observables, operators and cleanup.', lessons: [
{ id: 'observables', t: 'Observables',
  b: `<p>An <b>Observable</b> is a stream of values over time: clicks, HTTP responses, timers.</p>
<ul><li>Nothing happens until you <code>subscribe</code>.</li><li>A stream can emit <b>next</b> values, an <b>error</b>, or <b>complete</b>.</li><li>A <b>Promise</b> gives one value; an Observable can give many.</li></ul>
<div class="life"><b>Real-life example</b><p>A YouTube channel. Videos (values) arrive over time, but only if you subscribe.</p></div>`,
  ex: { l: 'ts', c: `
import { interval, take } from 'rxjs';

interval(1000).pipe(take(3)).subscribe({
  next: n => console.log('tick', n),
  complete: () => console.log('done'),
});` },
  x: { q: 'What must you do before an Observable starts emitting?', a: ['subscribe'], h: 'Like a YouTube channel.' } },

{ id: 'operators', t: 'Operators',
  b: `<p>Operators transform streams inside <code>.pipe()</code>.</p>
<div class="tw"><table><tr><th>Operator</th><th>Does</th></tr><tr><td>map</td><td>Change each value</td></tr><tr><td>filter</td><td>Keep some values</td></tr><tr><td>debounceTime</td><td>Wait for a pause (search boxes)</td></tr><tr><td>switchMap</td><td>Start a new request and cancel the old one</td></tr><tr><td>catchError</td><td>Handle an error and keep going</td></tr></table></div>`,
  ex: { l: 'ts', c: `
search$ = this.query.valueChanges.pipe(
  debounceTime(300),
  map(q => q.trim()),
  filter(q => q.length > 1),
  switchMap(q => this.api.search(q).pipe(catchError(() => of([])))),
);` },
  x: { q: 'Which operator cancels the previous inner request when a new value arrives?', a: ['switchMap', 'switchmap'], h: 'switch...' } },

{ id: 'cleanup', t: 'Subscriptions and Cleanup',
  b: `<p>A subscription that is never closed keeps running after the component is gone. That is a <b>memory leak</b>.</p>
<ul><li>Prefer the <code>async</code> pipe or <code>toSignal()</code>, which clean up for you.</li><li>Otherwise use <code>takeUntilDestroyed()</code>.</li><li>Never subscribe inside another subscribe; use a flattening operator.</li></ul>`,
  ex: { l: 'ts', c: `
export class ListsPage {
  private api = inject(CustomListApi);
  lists = toSignal(this.api.load(this.projectId), { initialValue: [] });

  constructor() {
    this.events$.pipe(takeUntilDestroyed()).subscribe(e => this.onEvent(e));
  }
}` },
  x: { q: 'Which function turns an Observable into a signal and cleans up for you?', a: ['toSignal', 'tosignal'], h: 'to...' } }
]}
]}]);

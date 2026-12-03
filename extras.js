(function () {
  function terms(rows) {
    return '<div class="tw"><table><tr><th>Word</th><th>Meaning in simple words</th></tr>' +
      rows.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></div>';
  }
  function OV(name, o) {
    return { id: 'overview', t: name + ' Overview', b:
      '<h3>What it is</h3>' + o.what +
      '<h3>Why it exists</h3>' + o.why +
      '<div class="life"><b>Picture it like this</b>' + o.life + '</div>' +
      (o.how ? '<h3>How it works, step by step</h3><ol class="flow">' + o.how.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ol>' : '') +
      '<h3>Words you will meet</h3>' + terms(o.terms) +
      (o.fits ? '<h3>Where it fits</h3>' + o.fits : '') };
  }
  function RC(name, r) {
    return { id: 'recap', t: name + ' Recap', b:
      '<h3>You now understand</h3><ul>' + r.know.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul>' +
      '<div class="mistake"><b>Common mistakes to avoid</b><ul>' + r.mistakes.map(function (k) { return '<li>' + k + '</li>'; }).join('') + '</ul></div>' +
      '<h3>What comes next</h3>' + r.next };
  }
  function mistake(items) { return '<div class="mistake"><b>Common mistakes</b><ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul></div>'; }
  function flow(title, steps) { return '<h3>' + title + '</h3><ol class="flow">' + steps.map(function (s) { return '<li><span>' + s + '</span></li>'; }).join('') + '</ol>'; }

  window.SCHOOL_HELP = { OV: OV, RC: RC, mistake: mistake, flow: flow, terms: terms };
  window.SCHOOL_EXTRAS = {

  /* ================= FRONTEND ================= */
  html: {
    overview: OV('HTML', {
      what: `<p>HTML is the language that describes what is on a web page: headings, paragraphs, links, images, buttons, forms. It does not decide colours or behaviour. It only says <b>what each piece is</b>.</p>`,
      why: `<p>A browser needs a standard way to know "this is a title", "this is a link", "this is an input". HTML gives every browser, screen reader and search engine the same structure to read.</p>`,
      life: `<p>A house plan. It shows where the rooms, doors and windows are. It doesn't say what colour the walls are (that is CSS) or how the lights switch on (that is JavaScript).</p>`,
      how: ['The server sends an HTML text file to the browser.', 'The browser reads it top to bottom and turns every tag into an object.', 'Those objects form a tree called the DOM (Document Object Model).', 'CSS is applied to the tree to decide how it looks.', 'JavaScript can read and change the tree while the page is open.'],
      terms: [['Tag', 'A label in angle brackets, like &lt;p&gt;. Most come in pairs: opening and closing.'], ['Element', 'Opening tag + content + closing tag. One piece of the page.'], ['Attribute', 'Extra information inside the opening tag, like href or id.'], ['DOM', 'The tree of elements the browser builds from your HTML.'], ['Semantic', 'Using the tag that matches the meaning (button for an action, nav for navigation).'], ['Accessibility (a11y)', 'Making the page usable by everyone, including people using screen readers or keyboards.']] }),
    recap: RC('HTML', {
      know: ['HTML describes structure and meaning, not looks.', 'Elements are built from tags; attributes add details.', 'Lists, tables and forms each have their own tags.', 'Labels connect to inputs with for and id.', 'Semantic tags and alt text make pages accessible.'],
      mistakes: ['Using a div with a click handler instead of a button.', 'Forgetting alt on images or labels on inputs.', 'Using tables for page layout.', 'Trusting browser validation as security; the server must check again.'],
      next: `<p>Now make it look good: <a href="#css-overview">CSS Overview</a>.</p>` })
  },

  css: {
    overview: OV('CSS', {
      what: `<p>CSS (Cascading Style Sheets) is the language that decides how HTML looks: colours, fonts, sizes, spacing, and where things sit on the screen.</p>`,
      why: `<p>Keeping looks separate from structure means you can restyle a whole site by changing one file, and the same HTML can look right on a phone and a big monitor.</p>`,
      life: `<p>Clothes and furniture for the house plan. Same rooms, but you can repaint, move the sofa or switch to a winter look without rebuilding walls.</p>`,
      how: ['You write rules: a selector says which elements, declarations say what to change.', 'The browser collects every rule that matches each element.', 'When rules disagree, the most specific one wins; if equal, the last one wins. This is the "cascade".', 'The browser calculates each box size with the box model.', 'Layout systems (Flexbox, Grid) place the boxes, then the page is painted.'],
      terms: [['Selector', 'Which elements a rule targets: p, .card, #main.'], ['Property / value', 'What to change and to what: color: teal.'], ['Cascade', 'The rules for which style wins when several match.'], ['Specificity', 'How strong a selector is. id beats class beats tag.'], ['Box model', 'Content, padding, border and margin around every element.'], ['Flexbox / Grid', 'Layout tools for one direction / two directions.'], ['Media query', 'Rules that only apply at certain screen sizes.'], ['Design token', 'A named, shared value like --accent, used across a product.']] }),
    recap: RC('CSS', {
      know: ['A rule = selector + declarations.', 'Specificity and order decide which rule wins.', 'Every element is a box: content, padding, border, margin.', 'Flexbox for one direction, Grid for two.', 'Media queries and relative units make pages responsive.', 'CSS variables (tokens) make theming and dark mode easy.'],
      mistakes: ['Using ids or !important to "win" a style fight.', 'Spacing siblings with margins instead of gap.', 'Fixed pixel widths that break on phones.', 'Raw colour codes in components instead of tokens.'],
      next: `<p>Now make it move: <a href="#js-overview">JavaScript Overview</a>.</p>` })
  },

  js: {
    overview: OV('JavaScript', {
      what: `<p>JavaScript is a programming language. In the browser it makes pages react: open menus, validate forms, load data. On the server (Node.js) it powers backends. Full-stack teams use it, through TypeScript, in both places.</p>`,
      why: `<p>HTML and CSS are static. Anything that changes after the page loads, such as a click, new data or a timer, needs a programming language that runs inside the browser. JavaScript is the only one every browser understands.</p>`,
      life: `<p>The house's electricity and plumbing. The plan (HTML) and decoration (CSS) are there, but nothing happens until you switch something on.</p>`,
      how: ['The browser downloads your script.', 'The JavaScript engine runs it line by line on one thread.', 'Your code registers handlers: "when this button is clicked, do X".', 'Slow work (network, timers) runs in the background and calls you back when ready.', 'Your handlers change the DOM, and the browser repaints.'],
      terms: [['Variable', 'A named box holding a value (const, let).'], ['Function', 'A reusable block of code with inputs and an output.'], ['Object / array', 'A set of named values / an ordered list.'], ['Event', 'Something that happened: click, input, load.'], ['Callback', 'A function you give to someone else to call later.'], ['Promise', 'A value that will arrive later, or fail.'], ['async / await', 'A readable way to wait for promises.'], ['Module', 'A file that exports and imports code.']],
      fits: `<p>Everything you write in Angular and NestJS is TypeScript, which compiles to JavaScript. Understanding async code is the key to both frontend data loading and backend database calls.</p>` }),
    recap: RC('JavaScript', {
      know: ['const by default, let when it changes, never var.', 'Compare with ===.', 'Functions take parameters and return values.', 'map, filter, find and reduce work on arrays.', 'The DOM can be read and changed, and events trigger code.', 'Promises and async/await handle slow work; try/catch handles failures.', 'JSON is how data travels between browser and server.'],
      mistakes: ['Forgetting await, so you get a Promise instead of the value.', 'Not catching errors from async calls.', 'Using == and getting surprising type conversions.', 'Mutating shared objects when you meant to make a copy.'],
      next: `<p>Learn how browsers and servers talk: <a href="#web-overview">Web &amp; HTTP Overview</a>.</p>` }),
    more: {
      modules: `<h3>Why modules matter</h3><p>Without modules, every file shares one global space, and names collide. Modules give each file its own private space and make dependencies explicit: you can see exactly what a file needs by reading its imports.</p>` + mistake(['Circular imports: file A imports B and B imports A. One of them gets undefined.', 'Default exports with different names in every file; named exports are easier to search.'])
    }
  },

  web: {
    overview: OV('Web & HTTP', {
      what: `<p>The web is a conversation between <b>clients</b> (browsers, apps) and <b>servers</b>. They speak <b>HTTP</b>: the client sends a request, the server sends one response.</p>`,
      why: `<p>Every frontend feature that saves or loads data is an HTTP call. If you understand requests, responses, status codes, headers and cookies, you can debug most "it doesn't load" problems yourself.</p>`,
      life: `<p>Ordering at a restaurant counter. You (client) ask for something specific (request). The kitchen (server) hands back the food or says "sold out" (response with a status).</p>`,
      how: ['DNS turns the domain name into an IP address.', 'The browser opens a secure connection (TLS) to that address.', 'It sends a request: method, path, headers and maybe a body.', 'The server processes it and sends a status code, headers and a body.', 'The browser uses the body: shows HTML, or hands JSON to your JavaScript.'],
      terms: [['Client / server', 'The one asking / the one answering.'], ['Request / response', 'The question / the answer.'], ['Method', 'The verb: GET, POST, PUT, PATCH, DELETE.'], ['Status code', 'A three-digit result: 2xx ok, 4xx your fault, 5xx server fault.'], ['Header', 'A key-value note on a request or response.'], ['Cookie', 'A small value the browser stores and sends back automatically.'], ['CORS', 'Browser rule about which sites may read responses from another site.'], ['REST', 'An API style: URLs name things, methods say what to do.']] }),
    recap: RC('Web & HTTP', {
      know: ['How a request travels from browser to server and back.', 'What each HTTP method means and which ones may change data.', 'How to read status codes, especially 400, 401, 403, 404, 409 and 500.', 'What headers and cookies do, and why HttpOnly matters.', 'The difference between SSE, WebSockets and polling.', 'How to use DevTools Network to debug a call.'],
      mistakes: ['Changing data in a GET request.', 'Confusing 401 (who are you?) with 403 (not allowed).', 'Reading only the frontend when a request fails; always check the response body and status.'],
      next: `<p>Add types to your JavaScript: <a href="#ts-overview">TypeScript Overview</a>.</p>` }),
    more: {
      rest: `<h3>A full REST example</h3><p>Think of one resource, "custom lists", and every action on it:</p><ol class="flow"><li><span><code>GET /lists?projectId=p-42</code> returns 200 and an array.</span></li><li><span><code>POST /lists</code> with a JSON body returns 201 and the new list with its id.</span></li><li><span><code>GET /lists/7</code> returns 200, or 404 if it doesn't exist.</span></li><li><span><code>PATCH /lists/7</code> with <code>{"name":"VIP"}</code> returns 200 with the updated list.</span></li><li><span><code>DELETE /lists/7</code> returns 204 with no body.</span></li></ol><p>The URL never contains a verb like "create" or "delete". The method already says it.</p>`
    }
  },

  ts: {
    overview: OV('TypeScript', {
      what: `<p>TypeScript is JavaScript with <b>types</b>. You describe the shape of your data, and a compiler checks your code before it runs.</p>`,
      why: `<p>In large apps, most bugs are "I thought this was a number, but it was undefined". Types catch those while you type, make editors autocomplete correctly, and make refactoring safe.</p>`,
      life: `<p>Labelled containers in a kitchen. If the jar says "sugar", nobody pours salt into it by accident.</p>`,
      how: ['You write .ts files with type annotations.', 'The TypeScript compiler (tsc) checks every type.', 'If something doesn\'t fit, you get an error in the editor or the build.', 'The compiler removes all types and outputs plain JavaScript.', 'That JavaScript runs in the browser or Node.'],
      terms: [['Type annotation', 'Saying what type something is: name: string.'], ['Interface / type alias', 'A named description of an object shape.'], ['Union', 'One of several types: "open" | "done".'], ['Narrowing', 'Checking which type you have inside an if.'], ['Generic', 'A type parameter, like the T in Array&lt;T&gt;.'], ['Decorator', 'An @function that adds metadata to a class or field.'], ['strict mode', 'Compiler setting that turns on all safety checks.']] }),
    recap: RC('TypeScript', {
      know: ['Types are checked at build time and removed at runtime.', 'Interfaces describe object shapes; ? marks optional fields.', 'Unions plus narrowing model states safely.', 'Generics make reusable code type-safe.', 'Decorators power Angular and NestJS.', 'strict mode catches null and undefined bugs.'],
      mistakes: ['Using any to silence an error; it hides the real bug.', 'Casting with as to a type the value doesn\'t really have.', 'Thinking types validate data from the network. They don\'t: validate at runtime too (DTOs).'],
      next: `<p>Build apps with it: <a href="#angular-overview">Angular Overview</a>.</p>` })
  },

  angular: {
    overview: OV('Angular', {
      what: `<p>Angular is a full framework for building web apps. It gives you components for UI, services for logic, dependency injection, a router, HTTP, forms and testing, all designed to work together.</p>`,
      why: `<p>Building a large app with plain JavaScript gets messy: who owns this data, who updates this part of the screen? Angular gives a clear structure, so many developers can work on one big app without stepping on each other.</p>`,
      life: `<p>A Lego set with instructions. Components are bricks, services are the shared parts box, the router is the instruction book that says which page you are on.</p>`,
      how: ['The app starts from a root component and a config (app.config.ts).', 'The router picks which page component to show for the URL.', 'Components render templates and read data from signals.', 'Components call services; services call the backend with HttpClient.', 'When a signal changes, Angular updates only the parts of the screen that use it.'],
      terms: [['Component', 'A class + template + styles for one piece of UI.'], ['Template', 'HTML with Angular syntax like {{ }}, @if and (click).'], ['Signal', 'A value that tells Angular when it changes.'], ['Service', 'A class for shared logic or data.'], ['Dependency injection', 'Angular gives a class the services it asks for.'], ['Router', 'Maps URLs to components.'], ['Guard', 'Decides if navigation is allowed.'], ['Interceptor', 'Runs on every HTTP request and response.']] }),
    recap: RC('Angular', {
      know: ['Components own pieces of UI; inputs and outputs connect them.', 'Signals and computed values drive updates.', '@if, @for (with track) and @defer control templates.', 'Services hold logic and API calls; inject() provides them.', 'The router lazy-loads pages and guards protect them.', 'Interceptors add cookies, headers and error handling to every call.', 'Reactive forms describe fields and validation in code.'],
      mistakes: ['Calling HttpClient directly from components.', 'Missing or unstable track in @for.', 'Forgetting the error path of a save.', 'Thinking a route guard is security; the backend must check too.'],
      next: `<p>Master streams: <a href="#rxjs-overview">RxJS Overview</a>, then cross to the server with <a href="#node-overview">Node.js</a>.</p>` })
  },

  rxjs: {
    overview: OV('RxJS', {
      what: `<p>RxJS is a library for working with <b>streams</b>: values that arrive over time, like clicks, keystrokes or HTTP responses.</p>`,
      why: `<p>Real apps react to many things at once: a search box that waits for typing to stop, cancels the old request and handles errors. Doing this with callbacks is painful. RxJS gives small operators you combine like Lego.</p>`,
      life: `<p>A water pipe system. Water (values) flows through; you add filters, splitters and valves (operators) along the pipe. Nothing flows until someone opens the tap (subscribe).</p>`,
      terms: [['Observable', 'A stream of values over time.'], ['Subscribe', 'Start listening; nothing runs before this.'], ['Operator', 'A function that transforms a stream, used inside pipe().'], ['Subject', 'A stream you can push values into yourself.'], ['Unsubscribe', 'Stop listening, to avoid memory leaks.']],
      fits: `<p>Angular's HttpClient, router events and form valueChanges are all Observables. In new code, signals handle most state, and RxJS handles event streams and HTTP.</p>` }),
    recap: RC('RxJS', {
      know: ['Observables are lazy: subscribe starts them.', 'pipe() chains operators like map, filter, debounceTime and switchMap.', 'catchError keeps a stream alive after an error.', 'toSignal, the async pipe and takeUntilDestroyed clean up for you.'],
      mistakes: ['Subscribing inside a subscribe.', 'Never unsubscribing from long-lived streams.', 'Letting one error kill a stream that should keep running.'],
      next: `<p>You have finished the Frontend track. Cross to the server: <a href="#node-overview">Node.js Overview</a>.</p>` })
  },

  /* ================= BACKEND ================= */
  node: {
    overview: OV('Node.js', {
      what: `<p>Node.js runs JavaScript on a server instead of in a browser. It can open network ports, read files, talk to databases and run for months without stopping.</p>`,
      why: `<p>It lets one language serve both frontend and backend, and its event loop is very good at handling thousands of connections that mostly wait for databases and networks.</p>`,
      life: `<p>One very fast waiter serving a whole restaurant. They never stand and wait at the kitchen; they take the next order while food cooks.</p>`,
      how: ['You start a process: node main.js.', 'Your code opens a port and registers handlers.', 'A request arrives; Node runs your handler.', 'When the handler waits for a database, Node serves other requests.', 'When the database answers, Node continues your handler and sends the response.'],
      terms: [['Runtime', 'The program that runs your JavaScript (Node, bun).'], ['Event loop', 'The cycle that runs ready callbacks one at a time.'], ['Package', 'A reusable library from npm.'], ['package.json', 'Your project\'s list of dependencies and scripts.'], ['Lockfile', 'Exact versions of every installed package.'], ['process.env', 'Where environment variables are read.'], ['Signal (SIGTERM)', 'A message from the OS asking the process to stop.']] }),
    recap: RC('Node.js', {
      know: ['Node runs JavaScript on servers with one main thread and an event loop.', 'Dependencies are pinned in a lockfile.', 'A server listens on a port and answers requests.', 'Config comes from environment variables and should fail fast if missing.', 'A good server shuts down gracefully on SIGTERM.'],
      mistakes: ['Blocking the event loop with heavy synchronous work.', 'Unhandled promise rejections.', 'Outgoing HTTP calls with no timeout.', 'Default values for secrets in code.'],
      next: `<p>Add structure: <a href="#nestjs-overview">NestJS Overview</a>.</p>` })
  },

  nestjs: {
    overview: OV('NestJS', {
      what: `<p>NestJS is a backend framework for Node.js. It gives you modules, controllers, services, dependency injection, validation, guards and testing tools, in the same style as Angular.</p>`,
      why: `<p>A plain Node server is one big function. As it grows, routing, validation, permissions and error handling get tangled. NestJS separates each concern into its own piece, so a big team can work on a big backend.</p>`,
      life: `<p>A restaurant kitchen. The head chef (controller) reads orders, cooks (services) do the work, the store-keeper (repository) fetches ingredients, the door checker (guard) stops people without a ticket, and the manager (exception filter) handles complaints politely.</p>`,
      how: ['Middleware reads the raw request: session, headers.', 'Guards decide if the caller may continue.', 'Interceptors wrap the call (timing, logging).', 'Pipes validate and transform the body and params into DTOs.', 'The controller method runs and calls a service.', 'The service does the work and returns a result.', 'If anything throws, an exception filter turns it into a clean HTTP error.'],
      terms: [['Module', 'Groups controllers and providers.'], ['Controller', 'Maps routes to methods.'], ['Provider / service', 'An injectable class with business logic.'], ['DTO', 'A class describing a valid request body.'], ['Pipe', 'Validates or transforms input.'], ['Guard', 'Allows or blocks a request.'], ['Interceptor', 'Wraps a handler to add behaviour.'], ['Exception filter', 'Turns errors into responses.']] }),
    recap: RC('NestJS', {
      know: ['The request order: middleware, guards, interceptors, pipes, controller, service, filter.', 'Controllers stay thin; services hold logic.', 'DTOs with class-validator and whitelist protect your inputs.', 'Guards read route metadata to check permissions.', 'Errors use proper HTTP exceptions with a code and message.', 'Services can be unit-tested with fake providers.'],
      mistakes: ['@Body() body: any (no validation).', 'Business logic inside controllers.', 'A user route with no permission decorator.', 'Leaking stack traces or SQL errors to clients.'],
      next: `<p>Design clean contracts: <a href="#api-overview">API Design Overview</a>.</p>` })
  },

  api: {
    overview: OV('API Design', {
      what: `<p>An API (Application Programming Interface) is the contract between two programs: which URLs exist, what to send, and what comes back.</p>`,
      why: `<p>Frontends, mobile apps and other services depend on your API. A clear, stable contract lets them build without asking you every time, and lets you change the inside without breaking them.</p>`,
      life: `<p>A restaurant menu. Customers don't need to know the recipes; they need clear dish names, prices and what comes on the plate. Changing a dish without telling anyone breaks trust.</p>`,
      terms: [['Resource', 'A thing the API manages, like a list or a task.'], ['Endpoint', 'One method + URL, like POST /lists.'], ['Payload', 'The JSON body.'], ['Pagination', 'Returning results in pages.'], ['Idempotent', 'Safe to repeat with the same result.'], ['Breaking change', 'A change that makes old clients fail.'], ['OpenAPI', 'A standard file that documents an API.']] }),
    recap: RC('API Design', {
      know: ['URLs are nouns; methods are verbs.', 'Lists are paginated, filtered and sorted with query parameters.', 'Errors have a stable code, a message and the right status.', 'Important POSTs can be made idempotent with a key.', 'Changes must stay compatible with old clients.', 'OpenAPI documents the contract.'],
      mistakes: ['Returning every row with no limit.', 'Verbs in URLs (/createList).', 'Renaming fields without a migration plan for clients.', 'Different error shapes in every endpoint.'],
      next: `<p>Store the data: <a href="#sql-overview">SQL Overview</a>.</p>` }),
    more: {
      resources: `<h3>Designing one resource, end to end</h3><p>Start with the nouns in the business: "project", "custom list", "list item". Nest them only one level when ownership is clear: <code>/lists/7/items</code>. For each, decide which of the five actions (list, read, create, update, delete) you actually need. Don't build endpoints nobody uses.</p>` + mistake(['POST /getLists: a read hidden in a POST, so it can\'t be cached or bookmarked.', 'Returning 200 with {"error": "..."} in the body instead of a 4xx status.'])
    }
  },

  sql: {
    overview: OV('SQL', {
      what: `<p>SQL (Structured Query Language) is how you ask a relational database to store, find, change and combine data.</p>`,
      why: `<p>Data must survive restarts, be shared by many servers, stay correct when many people write at once, and be searchable fast. Relational databases do all of that, and SQL is the language they all understand.</p>`,
      life: `<p>A library with a strict librarian. Books (rows) sit on labelled shelves (tables), every book has a barcode (primary key), the catalogue (index) finds them fast, and checkouts (transactions) are all-or-nothing.</p>`,
      how: ['You send a SQL statement to the database.', 'The planner decides the fastest way to run it (which indexes to use).', 'The executor reads or writes rows.', 'Changes inside a transaction stay invisible to others until COMMIT.', 'The result rows come back to your program.'],
      terms: [['Table', 'A set of rows with the same columns.'], ['Row / column', 'One record / one field.'], ['Primary key', 'The unique id of each row.'], ['Foreign key', 'A column pointing at a row in another table.'], ['JOIN', 'Combining rows of two tables that share a value.'], ['Index', 'A lookup structure that makes searches fast.'], ['Transaction', 'A group of statements that succeed or fail together.']] }),
    recap: RC('SQL', {
      know: ['SELECT with WHERE, ORDER BY and LIMIT.', 'INSERT, UPDATE and DELETE, plus upserts.', 'INNER vs LEFT JOIN.', 'GROUP BY with aggregates and HAVING.', 'Why indexes speed up reads.', 'Transactions are all-or-nothing.'],
      mistakes: ['UPDATE or DELETE without WHERE.', 'SELECT * on wide tables when you need two columns.', 'Building SQL by gluing strings with user input.'],
      next: `<p>Go deeper on PostgreSQL: <a href="#postgres-overview">PostgreSQL Overview</a>.</p>` })
  },

  postgres: {
    overview: OV('PostgreSQL', {
      what: `<p>PostgreSQL ("Postgres") is a free, very capable SQL database. Beyond standard SQL it has rich types (uuid, jsonb, timestamptz), partitioning and a powerful query planner.</p>`,
      why: `<p>It is reliable, standard, and flexible enough for both strict relational data and semi-structured JSON, which is why so many companies pick it.</p>`,
      life: `<p>A professional warehouse. Strict rules on every shelf (constraints), a plan for every expansion (migrations), and a manager who chooses the fastest route to fetch goods (query planner).</p>`,
      terms: [['psql', 'The command-line client for Postgres.'], ['Schema', 'A named group of tables inside a database.'], ['jsonb', 'Binary JSON column you can query and index.'], ['Constraint', 'A rule the database enforces (unique, not null, foreign key).'], ['Migration', 'A versioned change to the schema.'], ['Query plan', 'How Postgres decided to run your query.'], ['Partition', 'A slice of a big table.'], ['Connection pool', 'Reused open connections.']] }),
    recap: RC('PostgreSQL', {
      know: ['How to explore a database with psql.', 'When to use uuid, timestamptz, jsonb and numeric.', 'How constraints protect data even when code is buggy.', 'How to write safe, idempotent migrations with expand/contract.', 'How to read EXPLAIN ANALYZE output.', 'Why partitions and pools matter at scale.'],
      mistakes: ['Renaming or dropping a column in the same release as the code change.', 'Missing indexes on columns you filter by.', 'Too many connections: pods × pool size over the limit.', 'Using float for money.'],
      next: `<p>Talk to Postgres from TypeScript: <a href="#typeorm-overview">TypeORM Overview</a>.</p>` })
  },

  typeorm: {
    overview: OV('TypeORM', {
      what: `<p>TypeORM is an ORM (Object-Relational Mapper) for TypeScript. It maps database tables to classes, so you can read and write rows as objects.</p>`,
      why: `<p>Writing SQL by hand for every simple read and write is repetitive and easy to get wrong. An ORM handles the routine work, while still letting you write raw SQL for complex queries.</p>`,
      life: `<p>A translator between two languages. You speak TypeScript objects, the database speaks SQL rows; the ORM translates both ways.</p>`,
      terms: [['Entity', 'A class mapped to a table.'], ['Column', 'A class field mapped to a table column.'], ['Repository', 'An object with find/save/delete for one entity.'], ['QueryBuilder', 'A safe way to build complex SQL in code.'], ['EntityManager', 'Runs queries, especially inside transactions.'], ['DataSource', 'The database connection configuration.']] }),
    recap: RC('TypeORM', {
      know: ['Entities map classes to tables.', 'Repositories handle routine reads and writes.', 'QueryBuilder and raw SQL handle complex queries, always with parameters.', 'Transactions use the manager they provide.'],
      mistakes: ['Changing an entity but forgetting the SQL migration.', 'Writing through the normal repository inside a transaction (it escapes the transaction).', 'A query per row in a loop (N+1).'],
      next: `<p>Move work to the background: <a href="#rabbitmq-overview">RabbitMQ Overview</a>.</p>` }),
    more: {
      entities: `<p>Read it line by line: <code>@Entity</code> names the table, <code>@PrimaryGeneratedColumn('uuid')</code> makes Postgres generate the id, <code>@Column</code> maps a field, <code>nullable: true</code> allows empty values, and <code>@CreateDateColumn</code> fills the creation time automatically.</p>`
    }
  },

  rabbitmq: {
    overview: OV('RabbitMQ', {
      what: `<p>RabbitMQ is a <b>message broker</b>. Programs send messages to it, it stores them safely, and other programs pick them up when they are ready.</p>`,
      why: `<p>Some work is slow (running a business process), some must survive crashes (audit logs), and some needs many workers (sending notifications). Doing it inside an HTTP request makes users wait and loses work on failure. A queue lets you say "this must happen" and return at once.</p>`,
      life: `<p>A post office. Senders drop letters, the sorting room routes them by PIN code, letters wait in PO boxes, and the box owner collects them later. Undeliverable letters go to a special room instead of the bin.</p>`,
      how: ['A producer publishes a message to an exchange with a routing key.', 'The exchange copies it into every queue whose binding matches the key.', 'The queue stores it (on disk if persistent).', 'A consumer receives it and does the work.', 'The consumer acks (done) or nacks (failed). Failed messages are retried or dead-lettered.'],
      terms: [['Producer / consumer', 'The sender / the receiver.'], ['Exchange', 'The router that decides which queues get a message.'], ['Routing key', 'The address label on a message.'], ['Queue', 'Where messages wait.'], ['Binding', 'A rule linking a queue to an exchange.'], ['Ack / nack', 'Success / failure reply from the consumer.'], ['Dead-letter queue', 'Where messages go after they keep failing.'], ['Prefetch', 'How many unacked messages one consumer holds.']] }),
    recap: RC('RabbitMQ', {
      know: ['Why queues decouple, buffer and add reliability.', 'How exchanges, routing keys, bindings and queues fit together.', 'How to publish and consume in NestJS.', 'How ack, nack, retries and dead-letter queues handle failure.', 'Why consumers must be idempotent.', 'Why you publish only after commit, and what an outbox is.', 'How database leases make cron jobs run once across replicas.'],
      mistakes: ['Assuming exactly-once delivery.', 'Publishing before the database transaction commits.', 'No dead-letter queue, so a poison message loops forever.', 'Ignoring the false return from a failed publish.'],
      next: `<p>Speed things up: <a href="#redis-overview">Redis Overview</a>.</p>` })
  },

  redis: {
    overview: OV('Redis', {
      what: `<p>Redis is an in-memory data store. It keeps data in RAM, so reads and writes take microseconds.</p>`,
      why: `<p>Some data is read thousands of times a second, or only matters for a short time: caches, counters, locks, timers. Putting that in Postgres is slow and wasteful. Redis is built for it.</p>`,
      life: `<p>Sticky notes on your monitor versus the filing cabinet. The notes are instant to read but there aren't many, and they can fall off. Important records still go in the cabinet (Postgres).</p>`,
      terms: [['Key / value', 'A name and the data stored under it.'], ['TTL', 'Time to live: when a key expires.'], ['Cache', 'A fast copy of data that is slow to fetch.'], ['Sorted set', 'Members ordered by a score, like a timestamp.'], ['Atomic', 'Happens fully in one step, with nothing in between.'], ['Lua script', 'A small program Redis runs atomically.']] }),
    recap: RC('Redis', {
      know: ['Redis is fast because it lives in memory.', 'Which data type fits which job.', 'Cache-aside with TTLs and tenant-scoped keys.', 'Sorted sets plus Lua make reliable schedulers.', 'SET NX PX makes a simple lock; INCR makes a rate limit.'],
      mistakes: ['Caching without a TTL.', 'Forgetting to clear the cache when data changes.', 'Cache keys without the tenant id.', 'Treating Redis as the only copy of important data.'],
      next: `<p>Protect everything: <a href="#security-overview">Security &amp; Auth Overview</a>.</p>` }),
    more: {
      locks: `<h3>Why a lock needs an expiry</h3><p>If a worker takes a lock and then crashes, nobody can ever take it again, unless the lock expires on its own. That is why the lock uses <code>PX 30000</code>. Choose an expiry longer than the job normally takes, and release the lock only if you still own it (compare the value you stored).</p>`
    }
  },

  security: {
    overview: OV('Security & Auth', {
      what: `<p>Security is everything that stops the wrong person from seeing or changing data. For a web backend, it starts with three checks on every request: who are you, what may you do, and is this your data?</p>`,
      why: `<p>One missing check can leak a customer's data to another customer. In a multi-tenant product, that is the most serious kind of bug there is.</p>`,
      life: `<p>An office tower shared by many companies. A card proves who you are, opens only your floors, and never opens another company's office. Visitors get short passes that expire quickly.</p>`,
      how: ['The user logs in through an identity provider (OIDC).', 'The server creates a session and gives the browser a secure cookie.', 'On every request, middleware reads the session and sets the user and organisation.', 'Guards check the permission the route requires.', 'A tenant check confirms the data belongs to the user\'s organisation.', 'Only then does the controller run.'],
      terms: [['Authentication', 'Proving who you are.'], ['Authorisation', 'Deciding what you may do.'], ['Session', 'Server-side memory of a logged-in user.'], ['JWT', 'A signed token with claims.'], ['OIDC', 'Standard login protocol on top of OAuth 2.'], ['RBAC', 'Role-based access control.'], ['Tenant', 'One customer organisation.'], ['OWASP', 'A project listing the most common web security risks.']] }),
    recap: RC('Security & Auth', {
      know: ['The three questions every request must answer.', 'Why HttpOnly, Secure and SameSite cookies matter.', 'What a JWT is and why it must be verified and short-lived.', 'How OIDC login works.', 'How permissions and tenant checks protect routes.', 'The common attacks and their defences.'],
      mistakes: ['Trusting tenantId from the request body.', 'A new route without a permission decorator.', 'Putting secrets in JWT payloads, code or images.', 'Relying on hidden buttons as protection.'],
      next: `<p>You have finished the Backend track. Ship it: <a href="#docker-overview">Docker Overview</a> (and if you skipped them, <a href="#linux-overview">Linux</a> and <a href="#git-overview">Git</a>).</p>` })
  },

  /* ================= DEVOPS ================= */
  linux: {
    overview: OV('Linux & Shell', {
      what: `<p>Linux is the operating system almost every server and container runs. The shell is the text interface you use to control it.</p>`,
      why: `<p>Servers have no screen or mouse. Debugging a container, reading logs, checking ports or writing a deploy script all happen in the shell.</p>`,
      life: `<p>Talking to a very literal assistant. They do exactly what you say, very fast, and never ask "are you sure?".</p>`,
      terms: [['Shell', 'The program that reads your commands (bash, zsh).'], ['Path', 'Where a file is: /app/dist/main.js.'], ['Permission', 'Who may read, write or run a file.'], ['Process', 'A running program, with a PID.'], ['Port', 'A numbered door a program listens on.'], ['Pipe', 'Sending one command\'s output into another.'], ['Exit code', '0 = success, anything else = failure.']] }),
    recap: RC('Linux & Shell', {
      know: ['Moving around and managing files.', 'Reading permissions and making scripts runnable.', 'Combining commands with pipes, grep and redirects.', 'Finding processes and ports, and stopping them.', 'Setting and loading environment variables.', 'Writing safe scripts with set -euo pipefail.'],
      mistakes: ['rm -rf on the wrong path.', 'Running everything as root.', 'Unquoted variables that break on spaces.', 'Scripts that keep going after a failed command.'],
      next: `<p>Track your changes: <a href="#git-overview">Git Overview</a>.</p>` })
  },

  git: {
    overview: OV('Git', {
      what: `<p>Git is a version control system. It records snapshots of your code so you can go back in time, work in parallel branches, and combine everyone's work.</p>`,
      why: `<p>Without it, teams overwrite each other's work and nobody knows what changed or why. Every CI/CD pipeline starts from a git commit.</p>`,
      life: `<p>Save points in a game, plus parallel universes. You can try something risky on a branch and, if it fails, go back as if nothing happened.</p>`,
      how: ['You edit files in your working folder.', 'git add puts chosen changes in the staging area.', 'git commit saves a snapshot with a message.', 'git push sends your commits to the shared server.', 'A pull request asks the team to review and merge them into main.'],
      terms: [['Repository', 'The project and its full history.'], ['Commit', 'One saved snapshot.'], ['Branch', 'A movable pointer to a line of commits.'], ['Merge / rebase', 'Two ways to combine branches.'], ['Conflict', 'Two changes to the same lines.'], ['Remote', 'The shared copy (Bitbucket, GitHub).'], ['Hook', 'A script git runs on commit or push.']] }),
    recap: RC('Git', {
      know: ['The add → commit → push flow.', 'Feature branches and pull requests.', 'Merge vs rebase, and when not to rebase.', 'How to resolve conflicts.', 'Hooks and conventional commit messages.', 'What makes a good, small PR.'],
      mistakes: ['Committing .env files or secrets.', 'Force-pushing a shared branch.', 'Skipping hooks with --no-verify.', 'Giant PRs that mix unrelated changes.'],
      next: `<p>Package your app: <a href="#docker-overview">Docker Overview</a>.</p>` }),
    more: {
      conflicts: `<h3>What the markers mean</h3><pre><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
const limit = 20;      // your version
=======
const limit = 50;      // the other branch
&gt;&gt;&gt;&gt;&gt;&gt;&gt; origin/main</code></pre><p>Everything between <code>&lt;&lt;&lt;</code> and <code>===</code> is yours; between <code>===</code> and <code>&gt;&gt;&gt;</code> is theirs. Decide what the final code should be (it may be a mix), delete all three marker lines, save, and <code>git add</code>.</p>`
    }
  },

  docker: {
    overview: OV('Docker', {
      what: `<p>Docker packages an application with everything it needs into an <b>image</b>, and runs that image as an isolated <b>container</b> on any machine.</p>`,
      why: `<p>"It works on my machine" happens because machines differ: Node versions, system libraries, settings. A container carries its own environment, so it runs the same on a laptop, a test server and production.</p>`,
      life: `<p>Shipping containers. Before them, every ship loaded cargo differently. One standard box let any crane, ship and truck carry anything.</p>`,
      how: ['You write a Dockerfile: the recipe.', 'docker build follows it and produces an image made of layers.', 'You push the image to a registry.', 'A server pulls the image.', 'docker run (or Kubernetes) starts a container from it.'],
      terms: [['Image', 'A frozen, read-only package.'], ['Container', 'A running image.'], ['Dockerfile', 'The build recipe.'], ['Layer', 'One cached step of the image.'], ['Registry', 'A store of images.'], ['Tag', 'A version label on an image.'], ['Volume', 'Storage that outlives a container.'], ['Compose', 'Runs several containers together.']] }),
    recap: RC('Docker', {
      know: ['Images vs containers.', 'How to write a Dockerfile.', 'How layer caching works and why instruction order matters.', 'Why multi-stage builds and secret mounts keep images small and safe.', 'Ports, volumes and networks.', 'Running a local stack with Compose and healthchecks.'],
      mistakes: ['Using the latest tag.', 'Copying .npmrc or .env into the image.', 'Running as root.', 'Copying source before installing packages, which kills the cache.'],
      next: `<p>Run containers at scale: <a href="#k8s-overview">Kubernetes Overview</a>.</p>` })
  },

  k8s: {
    overview: OV('Kubernetes', {
      what: `<p>Kubernetes is a system that runs containers across many machines. You declare what you want ("2 copies of tasks-api, reachable at /api"), and it keeps making reality match.</p>`,
      why: `<p>In production you need many copies for load, restarts when things crash, updates without downtime, and a way to route traffic. Doing that by hand on many servers is impossible. Kubernetes automates it.</p>`,
      life: `<p>A restaurant chain manager. You give targets; they hire, replace and move cooks between branches so every kitchen keeps working.</p>`,
      how: ['You apply YAML (usually via Helm) describing Deployments, Services and Ingress.', 'The control plane stores the desired state.', 'The scheduler places pods on nodes with enough CPU and memory.', 'Each node pulls the image and starts containers.', 'Probes check health; controllers replace failed pods and roll out new versions.'],
      terms: [['Cluster', 'All the machines Kubernetes manages.'], ['Node', 'One machine.'], ['Pod', 'One running container (or a few).'], ['Deployment', 'Keeps N pods running and updates them.'], ['Service', 'Stable name and port for a set of pods.'], ['Ingress', 'Routes outside traffic in.'], ['Namespace', 'A separate area of the cluster.'], ['Probe', 'A health check.']] }),
    recap: RC('Kubernetes', {
      know: ['Desired state and how Kubernetes keeps it.', 'Pods are disposable; Deployments manage them.', 'Rolling updates run old and new together.', 'Services and Ingress route traffic.', 'ConfigMaps and Secrets inject config.', 'Probes, resources, OOMKilled and autoscaling.', 'How to debug with get, describe, logs and events.'],
      mistakes: ['No readiness probe, so traffic hits pods that aren\'t ready.', 'Memory limits too low.', 'Mutable image tags.', 'Autoscaling workers that must run once (cron).'],
      next: `<p>Template it all: <a href="#helm-overview">Helm Overview</a>.</p>` }),
    more: {
      config: `<h3>Why not bake config into the image?</h3><p>The same image must run in dev, QA and production. If the database host were inside the image, you would need a different image per environment, and you would no longer be testing what you ship. Config comes in from outside at start-up; the image never changes.</p>`
    }
  },

  helm: {
    overview: OV('Helm', {
      what: `<p>Helm is a package manager for Kubernetes. A <b>chart</b> holds templated YAML; <b>values</b> files fill in the details for each environment.</p>`,
      why: `<p>A real product needs dozens of Kubernetes files, nearly identical in dev, QA and production. Copying them means they drift apart. Helm keeps one template and small differences per environment, and tracks releases so you can roll back.</p>`,
      life: `<p>A wedding card template. One design; each couple only supplies names, date and place.</p>`,
      terms: [['Chart', 'A package of templates.'], ['Values', 'The inputs that fill the templates.'], ['Release', 'One installed copy of a chart.'], ['Revision', 'One version of a release, for rollback.'], ['Template function', 'Helpers like required, default, toYaml.']] }),
    recap: RC('Helm', {
      know: ['Chart structure and values files.', 'Templating with values, required and toYaml.', 'One chart for many environments.', 'Install, upgrade, history and rollback.'],
      mistakes: ['Secrets in values files committed to git.', 'default swallowing false or 0.', 'Wrong indentation from toYaml without nindent.', 'Copy-pasting charts per environment.'],
      next: `<p>Automate the whole path: <a href="#cicd-overview">CI/CD Overview</a>.</p>` }),
    more: {
      lifecycle: `<h3>What a rollback really does</h3><p>Helm keeps every revision's rendered YAML. <code>helm rollback</code> re-applies an older revision, so Kubernetes rolls the pods back to the older image. It does <b>not</b> undo database migrations, which is why migrations must be backward compatible.</p>`
    }
  },

  cicd: {
    overview: OV('CI/CD', {
      what: `<p>CI/CD is the automated path from a git push to running software: build, check, test, package and deploy, with no manual steps.</p>`,
      why: `<p>Manual releases are slow and error-prone, and bugs found late are expensive. Automation checks every change the same way, every time, and makes deploying boring and safe.</p>`,
      life: `<p>A car factory line with inspection stations. Every car passes every check; a failure stops the line before the car reaches a customer.</p>`,
      how: ['A developer pushes a branch and opens a pull request.', 'The CI pipeline installs, lints, type-checks and tests.', 'After review and merge, the main pipeline builds artifacts (images, packages).', 'Artifacts are pushed to a registry with a traceable version.', 'The deploy pipeline runs migrations and updates the environment.', 'Monitoring confirms the release is healthy; if not, roll back.'],
      terms: [['Pipeline', 'The automated sequence of stages.'], ['Stage / step', 'A group of steps / one command.'], ['Gate', 'A check that must pass.'], ['Artifact', 'What a build produces.'], ['Semver', 'MAJOR.MINOR.PATCH versioning.'], ['Rolling / canary / blue-green', 'Ways to release a new version safely.']] }),
    recap: RC('CI/CD', {
      know: ['CI vs continuous delivery vs continuous deployment.', 'Pipelines, stages and Jenkinsfiles.', 'Quality gates and baselines.', 'Traceable artifact versions and rollbacks.', 'Rolling, blue-green, canary and feature flags.', 'Affected-only builds in a monorepo.'],
      mistakes: ['Skipping local checks and waiting for CI to find them.', 'Overwriting an image tag.', 'Deploying migrations that break the old code.', 'Flaky tests that everyone learns to ignore.'],
      next: `<p>Know where it runs: <a href="#azure-overview">Cloud &amp; Azure Overview</a>.</p>` }),
    more: {
      intro: flow('A change\'s journey through a typical team', ['Local hooks lint and check the Jira key.', 'pr-checks runs gates, unit tests, UI and API suites.', 'Review and merge to main.', 'main-build runs affected checks and starts a QA run.', 'deploy builds and pushes images, then helm upgrade on AKS.', 'Jira tickets move to Ready For QA.'])
    }
  },

  azure: {
    overview: OV('Cloud & Azure', {
      what: `<p>The cloud rents computers, storage, networks and managed services on demand. Azure is Microsoft's cloud, and the one used in this course's examples.</p>`,
      why: `<p>Buying and running your own servers is slow and expensive. The cloud lets you create a Kubernetes cluster or registry in minutes, scale up and down, and pay for what you allocate.</p>`,
      life: `<p>Renting a furnished office instead of building one. You pick the size you need, move in today, and call the landlord when the air-con breaks.</p>`,
      terms: [['Region', 'A data-centre location.'], ['Resource group', 'A folder for related Azure resources.'], ['ACR', 'Azure Container Registry: private image store.'], ['AKS', 'Azure Kubernetes Service: managed Kubernetes.'], ['Service principal', 'An identity for a program.'], ['IaaS / PaaS / SaaS', 'Raw machines / managed platforms / finished apps.']] }),
    recap: RC('Cloud & Azure', {
      know: ['Core cloud vocabulary: region, resource group, IaaS/PaaS/SaaS.', 'How images are pushed to and pulled from ACR.', 'How to get AKS credentials.', 'Service principals and least privilege.', 'How allocation drives cost.'],
      mistakes: ['Personal accounts in pipelines instead of service principals.', 'Broad permissions "just to make it work".', 'Oversized resource requests that nobody uses.'],
      next: `<p>Watch it run: <a href="#observability-overview">Observability Overview</a>.</p>` }),
    more: {
      cost: `<p><b>Example:</b> a pod requests 2 CPU but uses 0.3. The cluster still reserves 2 CPU for it, so you pay for nodes to hold capacity nobody uses. Right-size requests from real metrics.</p>`
    }
  },

  observability: {
    overview: OV('Observability', {
      what: `<p>Observability is how well you can understand what a running system is doing from the outside, using logs, metrics and traces.</p>`,
      why: `<p>In production you can't attach a debugger. When users say "it's slow", you need data that already exists to find out where and why.</p>`,
      life: `<p>A hospital patient's monitor, journey record and nurse's notes. Together they tell the doctor that something is wrong, where, and why.</p>`,
      how: ['Code is instrumented, automatically or by hand.', 'Every request gets a trace id that travels across services and queues.', 'Spans, logs and metrics are sent to a collector.', 'A backend like SigNoz stores and shows them.', 'Alerts fire when key numbers go past a threshold.'],
      terms: [['Log', 'A recorded event with details.'], ['Metric', 'A number measured over time.'], ['Trace / span', 'One request\'s journey / one step of it.'], ['OpenTelemetry', 'The open standard for collecting all three.'], ['SLI / SLO', 'A measured reliability number / its target.'], ['Alert', 'A notification when something needs attention.']] }),
    recap: RC('Observability', {
      know: ['Logs say why, metrics say that, traces say where.', 'How to write useful structured logs.', 'How OpenTelemetry traces cross services and queues.', 'How to run and read SigNoz.', 'SLOs, error budgets and good alerts.', 'How to respond to an incident: mitigate first.'],
      mistakes: ['Logging secrets or personal data.', 'Empty catch blocks that hide errors.', 'Alerting on every CPU spike instead of user symptoms.', 'Fixing the root cause before stopping the damage.'],
      next: `<p>You have finished every track. Go back to the <a href="#roadmap">Roadmap</a> and build a full feature end to end: migration, endpoint, permission, event, UI, tests, deploy and trace.</p>` })
  }
  };
})();

(function () {
  var H = window.SCHOOL_HELP, OV = H.OV, RC = H.RC, mistake = H.mistake;
  var E = window.SCHOOL_EXTRAS;

  window.SCHOOL_ADD_TOPICS = [

  /* =================== FE TOOLING & PERFORMANCE =================== */
  { track: 'fe', after: 'rxjs', topic: { id: 'fe-tooling', name: 'Build Tools & Performance', level: 'int', blurb: 'What a build does, dev servers, runtime config, browser storage, speed and frontend tests.', lessons: [
  { id: 'build', t: 'What a Frontend Build Does',
    b: `<p>Browsers can't run TypeScript or Angular templates directly. A <b>build</b> turns your source into a few optimised files.</p>
<ol class="flow"><li><span><b>Compile</b>: TypeScript and templates → JavaScript.</span></li><li><span><b>Bundle</b>: hundreds of files → a few files, so the browser makes fewer requests.</span></li><li><span><b>Tree-shake</b>: remove code nobody imports.</span></li><li><span><b>Minify</b>: shorten names and remove spaces.</span></li><li><span><b>Split</b>: lazy routes become separate chunks loaded only when visited.</span></li><li><span><b>Hash</b>: file names get a content hash (<code>main.3f9a1c.js</code>) so browsers cache safely.</span></li></ol>`,
    ex: { l: 'bash', c: `
bun run ng build web --configuration=development
ls dist/apps/web     # the files the server will send` } },
  { id: 'dev-server', t: 'Dev Server, Live Reload and Proxy',
    b: `<p><code>ng serve</code> builds in memory, serves on port 4200, and rebuilds when you save. A <b>proxy</b> forwards <code>/api</code> calls from the dev server to the backend, so the browser sees one origin and CORS isn't a problem.</p>`,
    ex: { l: 'json', c: `
{
  "/api/process-engine": { "target": "http://localhost:3010", "secure": false },
  "/api": { "target": "http://localhost:3000", "secure": false }
}` } },
  { id: 'runtime-config', t: 'Runtime Configuration',
    b: `<p>If API URLs were baked in at build time, you would need a separate build for every environment. Instead, the app reads settings at <b>runtime</b> from a small script the server writes when it starts (<code>window.env</code>).</p>
<p>Result: <b>build once, deploy everywhere</b>. The same image runs in dev, QA and production.</p>` },
  { id: 'storage', t: 'Browser Storage',
    b: `<div class="tw"><table><tr><th>Storage</th><th>Lives</th><th>Good for</th><th>Never for</th></tr>
<tr><td>Cookie (HttpOnly)</td><td>Set by server, sent automatically</td><td>Sessions</td><td>Large data</td></tr>
<tr><td>localStorage</td><td>Until cleared, this browser only</td><td>Preferences (theme, last tab)</td><td>Tokens, secrets</td></tr>
<tr><td>sessionStorage</td><td>Until the tab closes</td><td>Temporary form drafts</td><td>Anything shared</td></tr>
<tr><td>IndexedDB</td><td>Until cleared</td><td>Large offline data</td><td>Secrets</td></tr></table></div>
<p>Anything JavaScript can read, an XSS attack can read. That's why sessions live in HttpOnly cookies.</p>` },
  { id: 'performance', t: 'Web Performance',
    b: `<p>Google's <b>Core Web Vitals</b> measure how fast a page feels:</p>
<ul><li><b>LCP</b> (Largest Contentful Paint): when the main content appears. Aim under 2.5 s.</li><li><b>INP</b> (Interaction to Next Paint): how quickly the page reacts to a click. Aim under 200 ms.</li><li><b>CLS</b> (Cumulative Layout Shift): how much things jump around. Aim under 0.1.</li></ul>
<p><b>How to make pages fast:</b> lazy-load routes, <code>@defer</code> heavy widgets, paginate long lists, use stable <code>track</code> in <code>@for</code>, avoid calling functions in templates, compress images, and don't load a huge library for one small feature.</p>` },
  { id: 'fe-tests', t: 'Testing the Frontend',
    b: `<ul><li><b>Component tests</b> (<code>ng test</code>) render a component with fake services and check its behaviour. Fast; no real browser layout.</li><li><b>Test ids</b> (<code>data-testid</code>) give tests stable hooks that don't break when text or CSS changes.</li><li><b>UI tests in a real browser</b> (Playwright) prove real CSS, overlays and clicks work.</li></ul>`,
    ex: { l: 'ts', c: `
it('shows an error when saving fails', async () => {
  api.create.mockReturnValue(throwError(() => new Error('500')));
  fixture.componentInstance.save();
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('Could not create the list');
});` } }
  ]}},

  /* =================== TESTING =================== */
  { track: 'be', after: 'typeorm', topic: { id: 'testing', name: 'Testing & QA', level: 'int', blurb: 'The test pyramid: unit, integration, API and end-to-end tests that catch real bugs.', lessons: [
  { id: 'pyramid', t: 'The Test Pyramid',
    b: `<p>Many fast <b>unit</b> tests at the bottom, fewer <b>integration</b> and <b>API</b> tests in the middle, and a few slow <b>end-to-end</b> tests on top.</p>
<div class="tw"><table><tr><th>Layer</th><th>Tests</th><th>Speed</th><th>Catches</th></tr>
<tr><td>Unit</td><td>One function or class, fakes for the rest</td><td>ms</td><td>Logic mistakes</td></tr>
<tr><td>Integration</td><td>Your code + a real database or queue</td><td>seconds</td><td>SQL and wiring mistakes</td></tr>
<tr><td>API</td><td>The running backend over HTTP</td><td>seconds</td><td>Rules, permissions, validation</td></tr>
<tr><td>End-to-end</td><td>Real browser + real backend</td><td>minutes</td><td>Broken user journeys</td></tr></table></div>
<p><b>Rule:</b> test each thing at the cheapest layer that can actually prove it.</p>` },
  { id: 'unit', t: 'Unit Tests and Mocks',
    b: `<p>A <b>mock</b> is a fake that records how it was called and returns what you tell it. Mock the edges (database, HTTP, queues), not your own logic.</p>
<p>Shape of every test: <b>Arrange</b> (set up), <b>Act</b> (call it), <b>Assert</b> (check the result).</p>`,
    ex: { l: 'ts', c: `
it('rejects a duplicate list name', async () => {
  // Arrange
  repo.findOne.mockResolvedValue({ id: '1', name: 'VIP' });
  // Act + Assert
  await expect(service.create({ name: 'VIP', projectId: 'p1' }, user))
    .rejects.toThrow(ConflictException);
  expect(repo.save).not.toHaveBeenCalled();
});` } },
  { id: 'integration', t: 'Integration Tests with Real Services',
    b: `<p>Mocks can lie: your SQL might be wrong even if the mock is happy. <b>Testcontainers</b> starts a real Postgres or RabbitMQ in Docker for the test and deletes it afterwards.</p>
<p>Use them for migrations, complex queries, transactions and message flows.</p>` },
  { id: 'api-tests', t: 'API Tests',
    b: `<p>Call the real backend over HTTP and check status codes and bodies. This is where security rules are proven: a user from another organisation must get 403.</p>`,
    ex: { l: 'ts', c: `
test('other org cannot read the list', async ({ request }) => {
  const res = await request.get('/api/custom-list/' + listOfOrgA, { headers: authAsOrgB });
  expect(res.status()).toBe(403);
});` } },
  { id: 'e2e', t: 'End-to-End Tests with Playwright',
    b: `<p><b>Playwright</b> drives a real browser like a user: open the page, click, type, check what appears.</p>
<ul><li>Find elements by role or test id, not by CSS class.</li><li>Wait for things to appear; never use fixed sleeps.</li><li>Keep E2E tests few and focused on the most important journeys.</li></ul>`,
    ex: { l: 'ts', c: `
test('user creates a custom list', async ({ page }) => {
  await page.goto('/lists');
  await page.getByRole('button', { name: 'New list' }).click();
  await page.getByLabel('List name').fill('VIP customers');
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('VIP customers')).toBeVisible();
});` } },
  { id: 'flaky', t: 'Flaky Tests, Coverage and Test Data',
    b: `<ul><li>A <b>flaky</b> test sometimes passes and sometimes fails with no code change. Causes: timing, shared data, test order, real clocks. Fix it or delete it; never ignore it.</li><li><b>Coverage</b> shows which lines ran during tests. High coverage with no real assertions is worthless.</li><li>Each test creates its own data and doesn't depend on other tests.</li></ul>` }
  ]}},

  /* =================== SEARCH =================== */
  { track: 'be', after: 'redis', topic: { id: 'search', name: 'Search (Meilisearch)', level: 'int', blurb: 'Fast, typo-tolerant search: indexes, filters, keeping data in sync and tenant safety.', lessons: [
  { id: 'why', t: 'Why a Search Engine',
    b: `<p>SQL <code>LIKE '%text%'</code> is slow on big tables, can't handle typos, and can't rank results by relevance. A <b>search engine</b> builds a special index for text and answers in milliseconds, even with spelling mistakes.</p>
<div class="life"><b>Real-life example</b><p>The index at the back of a book, plus a librarian who knows "colour" and "color" mean the same thing.</p></div>` },
  { id: 'index', t: 'Indexes and Documents',
    b: `<p>You send <b>documents</b> (JSON objects) to an <b>index</b>. You configure which fields are searchable, which can be filtered and which can be sorted.</p>`,
    ex: { l: 'bash', c: `
curl -X POST 'http://localhost:7700/indexes/tasks/documents' \\
  -H 'Content-Type: application/json' -H 'Authorization: Bearer <key>' \\
  --data '[{ "id": "1", "title": "Review claim", "tenantId": "org-a", "status": "open" }]'

curl -X POST 'http://localhost:7700/indexes/tasks/search' \\
  -H 'Content-Type: application/json' -H 'Authorization: Bearer <key>' \\
  --data '{ "q": "revew", "filter": "tenantId = org-a AND status = open" }'` } },
  { id: 'sync', t: 'Keeping the Index in Sync',
    b: `<p>Postgres is the source of truth; the search index is a copy. When data changes, the index must be updated.</p>
<ol class="flow"><li><span>The service saves to Postgres and commits.</span></li><li><span>It publishes an event ("task.updated").</span></li><li><span>A consumer updates the search document.</span></li><li><span>If that fails, the message is retried later.</span></li></ol>
<p>So search is <b>eventually consistent</b>: a few seconds behind is normal.</p>` },
  { id: 'tenant', t: 'Search and Tenant Safety',
    b: `<p>Every document must carry its tenant, and <b>every</b> search must filter by the caller's tenant on the server. Never let the browser choose the filter.</p>` + mistake(['Building the filter from user input.', 'Forgetting to delete documents when data is deleted.']) }
  ]}},

  /* =================== NETWORKING =================== */
  { track: 'ops', after: 'git', topic: { id: 'networking', name: 'Networking Basics', level: 'beg', blurb: 'IP addresses, ports, DNS, HTTPS certificates, load balancers and private networks.', lessons: [
  { id: 'ip-ports', t: 'IP Addresses and Ports',
    b: `<p>An <b>IP address</b> identifies a machine on a network. A <b>port</b> identifies one program on that machine.</p>
<div class="life"><b>Real-life example</b><p>The IP is a building's street address; the port is the flat number. Postgres lives in flat 5432, RabbitMQ in 5672, your API in 3000.</p></div>
<ul><li><code>127.0.0.1</code> / <code>localhost</code>: this same machine.</li><li><code>0.0.0.0</code> as a listen address: accept connections from any network interface (needed inside containers).</li><li>Private ranges like <code>10.x.x.x</code> and <code>192.168.x.x</code> are not reachable from the internet.</li></ul>` },
  { id: 'dns', t: 'DNS',
    b: `<p><b>DNS</b> turns names into IP addresses. Inside Kubernetes, DNS also turns service names (<code>tasks-api</code>) into the right pod addresses.</p>`,
    ex: { l: 'bash', c: `
nslookup app.example.com
dig +short app.example.com` } },
  { id: 'tls', t: 'HTTPS, TLS and Certificates',
    b: `<p><b>TLS</b> encrypts traffic so nobody in between can read or change it. A <b>certificate</b> proves the server really is the site it claims to be. HTTPS = HTTP over TLS.</p>
<ul><li>Certificates expire. An expired certificate makes browsers block the site.</li><li>In Kubernetes, TLS usually ends at the ingress; traffic inside the cluster goes to pods.</li><li>Never turn off certificate checks in code to "make it work".</li></ul>` },
  { id: 'lb', t: 'Load Balancers and Reverse Proxies',
    b: `<p>A <b>load balancer</b> spreads requests across several copies of a service. A <b>reverse proxy</b> sits in front of servers and forwards requests by path or host (and often handles TLS).</p>
<div class="life"><b>Real-life example</b><p>A host at a busy restaurant who seats each new group at the next free table.</p></div>` },
  { id: 'firewall', t: 'Firewalls and Private Networks',
    b: `<p>A <b>firewall</b> decides which traffic may reach which machine and port. Databases and queues should never be open to the internet; only the ingress is public.</p>` },
  { id: 'debug-net', t: 'Debugging Network Problems',
    b: `<div class="tw"><table><tr><th>Error</th><th>Usually means</th></tr>
<tr><td>Connection refused</td><td>Nothing is listening on that port.</td></tr>
<tr><td>Timeout</td><td>A firewall drops the traffic, or the host is wrong.</td></tr>
<tr><td>Name not resolved (ENOTFOUND)</td><td>DNS can't find the name.</td></tr>
<tr><td>Certificate error</td><td>Expired, wrong name or untrusted certificate.</td></tr>
<tr><td>502 Bad Gateway</td><td>The proxy reached nothing healthy behind it.</td></tr>
<tr><td>504 Gateway Timeout</td><td>The service behind the proxy was too slow.</td></tr></table></div>`,
    ex: { l: 'bash', c: `
curl -v http://localhost:3000/api/health/ready   # see each step of the request
nc -zv localhost 5432                            # is anything listening on 5432?` } }
  ]}},

  /* =================== NGINX =================== */
  { track: 'ops', after: 'docker', topic: { id: 'nginx', name: 'Nginx & Reverse Proxy', level: 'int', blurb: 'Serving a single-page app, proxying /api, and the ingress controller.', lessons: [
  { id: 'what', t: 'What Nginx Does',
    b: `<p><b>Nginx</b> is a very fast web server. It is used to serve static files (the built Angular app), to forward requests to backends (reverse proxy), and to handle HTTPS.</p>` },
  { id: 'spa', t: 'Serving a Single-Page App',
    b: `<p>An Angular app has one <code>index.html</code>. Routes like <code>/lists/7</code> exist only in the browser. If the server looks for a file called <code>/lists/7</code>, it returns 404 on refresh. The fix: send <code>index.html</code> for any path that isn't a real file.</p>`,
    ex: { l: 'nginx', c: `
server {
  listen 8080;
  root /usr/share/nginx/html;

  location / {
    try_files $uri $uri/ /index.html;
  }
}` } },
  { id: 'proxy', t: 'Proxying the API',
    b: `<p>The same nginx can forward <code>/api</code> to the backend, so the browser talks to one origin.</p>`,
    ex: { l: 'nginx', c: `
location /api/ {
  proxy_pass http://api:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  proxy_read_timeout 60s;
}` } },
  { id: 'ingress', t: 'The Ingress Controller',
    b: `<p>In Kubernetes, an <b>ingress controller</b> (often ingress-nginx) is nginx configured automatically from Ingress objects. You write the Ingress YAML; the controller writes the nginx config.</p>` }
  ]}},

  /* =================== OPERATIONS =================== */
  { track: 'ops', after: 'observability', topic: { id: 'operations', name: 'Production Operations', level: 'adv', blurb: 'Environments, secrets, backups, disaster recovery, feature flags, runbooks and on-call.', lessons: [
  { id: 'envs', t: 'Environments',
    b: `<div class="tw"><table><tr><th>Environment</th><th>Purpose</th><th>Data</th></tr>
<tr><td>Local</td><td>Your laptop</td><td>Fake / seeded</td></tr>
<tr><td>Dev</td><td>Every merge lands here first</td><td>Shared test data</td></tr>
<tr><td>QA</td><td>Testers verify tickets</td><td>Test data</td></tr>
<tr><td>UAT / staging</td><td>Customers or business accept a release; mirrors production</td><td>Production-like</td></tr>
<tr><td>Production</td><td>Real users</td><td>Real data, protected</td></tr></table></div>
<p>The same image moves through each environment; only configuration changes.</p>` },
  { id: 'secrets', t: 'Secrets Management',
    b: `<ul><li>Secrets (passwords, tokens, keys) never go in git, images, logs or chat.</li><li>Store them in a secret store (Kubernetes Secrets, a cloud key vault, CI credentials).</li><li>Give each service and person its own credentials, so one can be revoked alone.</li><li><b>Rotate</b> (replace) secrets regularly, and immediately if one leaks.</li></ul>` },
  { id: 'backups', t: 'Backups and Restore',
    b: `<p>A backup you have never restored is a hope, not a backup.</p>
<ul><li>Back up databases automatically, keep copies in another region.</li><li>Use point-in-time recovery for Postgres where possible.</li><li>Practise restoring on a schedule and time it.</li></ul>` },
  { id: 'dr', t: 'Disaster Recovery: RPO and RTO',
    b: `<ul><li><b>RPO</b> (Recovery Point Objective): how much data you can afford to lose. "At most 15 minutes."</li><li><b>RTO</b> (Recovery Time Objective): how long you can be down. "Back within 1 hour."</li></ul>
<p>These numbers decide how often you back up, and whether you need a standby system ready in another region.</p>` },
  { id: 'flags', t: 'Feature Flags',
    b: `<p>A <b>feature flag</b> lets you deploy code switched off and turn it on later, for some tenants first, without a new deploy. If it misbehaves, switch it off in seconds.</p>` },
  { id: 'runbooks', t: 'Runbooks and On-Call',
    b: `<p>A <b>runbook</b> is a written, step-by-step guide for a known situation: "queue is backing up", "disk is full", "certificate expires". During an incident, nobody should have to invent the steps.</p>
<p><b>On-call</b> means one person is reachable to respond to alerts, with clear escalation to others.</p>` }
  ]}}
  ];

  /* ---------- overviews and recaps for the new topics ---------- */
  E['fe-tooling'] = {
    overview: OV('Build Tools & Performance', {
      what: `<p>The tools that turn your Angular source into files a browser can load quickly, and the practices that keep the app fast.</p>`,
      why: `<p>Users leave slow apps. A good build and a few habits decide whether your app opens in one second or ten.</p>`,
      life: `<p>Packing a suitcase. You fold, remove what you don't need, and put what you need first on top.</p>`,
      terms: [['Bundle', 'Many source files combined into a few.'], ['Chunk', 'A piece of the bundle loaded on demand.'], ['Tree-shaking', 'Removing unused code.'], ['Proxy', 'Dev server forwarding /api to the backend.'], ['Core Web Vitals', 'LCP, INP and CLS speed scores.']] }),
    recap: RC('Build Tools & Performance', {
      know: ['What compile, bundle, tree-shake, minify and split mean.', 'Why the dev server proxies /api.', 'Build once, configure at runtime.', 'Which browser storage to use for what.', 'How to measure and improve page speed.', 'How to test components and journeys.'],
      mistakes: ['Storing tokens in localStorage.', 'Importing a whole library into the first bundle.', 'Baking environment URLs into the build.'],
      next: `<p>Cross to the server: <a href="#node-overview">Node.js Overview</a>.</p>` })
  };
  E.testing = {
    overview: OV('Testing & QA', {
      what: `<p>Automated tests are small programs that check your program. They run on every change, so mistakes are found in minutes instead of by customers.</p>`,
      why: `<p>Without tests, every change risks breaking something you didn't touch, and nobody dares to refactor.</p>`,
      life: `<p>A car factory tests every bolt, then the engine on a bench, then drives the finished car on a track. Each test is cheaper the earlier it runs.</p>`,
      terms: [['Unit test', 'Checks one piece with fakes around it.'], ['Mock', 'A fake that records calls.'], ['Integration test', 'Your code with a real database or queue.'], ['E2E test', 'A real browser and backend.'], ['Flaky', 'Sometimes passes, sometimes fails.'], ['Coverage', 'Which lines ran during tests.']] }),
    recap: RC('Testing & QA', {
      know: ['The test pyramid and where each kind of test belongs.', 'Arrange, Act, Assert.', 'When mocks help and when to use real services.', 'How API tests prove security rules.', 'How Playwright tests real journeys.', 'How to deal with flaky tests.'],
      mistakes: ['Tests with no real assertion.', 'Fixed sleeps instead of waiting for a condition.', 'Mocking your own logic so the test proves nothing.'],
      next: `<p>Move work to the background: <a href="#rabbitmq-overview">RabbitMQ Overview</a>.</p>` })
  };
  E.search = {
    overview: OV('Search', {
      what: `<p>A search engine indexes text so users can find records instantly, with typo tolerance and relevance ranking.</p>`,
      why: `<p>Databases are great at exact matches but slow and strict at free-text search. Users expect a Google-like search box.</p>`,
      life: `<p>A librarian with a perfect memory of every book's words.</p>`,
      terms: [['Index', 'A searchable collection of documents.'], ['Document', 'One JSON record in the index.'], ['Filter', 'Exact conditions like tenantId = x.'], ['Eventually consistent', 'Updated shortly after the database, not instantly.']] }),
    recap: RC('Search', {
      know: ['Why LIKE queries are not enough.', 'Documents, indexes, searchable and filterable fields.', 'Syncing with events and retries.', 'Server-side tenant filters on every search.'],
      mistakes: ['Treating the index as the source of truth.', 'Letting the client choose the tenant filter.'],
      next: `<p>Protect everything: <a href="#security-overview">Security &amp; Auth Overview</a>.</p>` })
  };
  E.networking = {
    overview: OV('Networking', {
      what: `<p>How computers find and talk to each other: addresses, ports, names, encryption and the boxes that route traffic.</p>`,
      why: `<p>Half of "it doesn't work" problems in DevOps are network problems: wrong port, wrong name, blocked firewall, expired certificate.</p>`,
      life: `<p>The postal system: street addresses (IP), flat numbers (ports), a phone book (DNS), sealed envelopes (TLS) and a sorting office (load balancer).</p>`,
      terms: [['IP address', 'A machine\'s address.'], ['Port', 'A program\'s door on that machine.'], ['DNS', 'Name to IP lookup.'], ['TLS / HTTPS', 'Encrypted, verified traffic.'], ['Load balancer', 'Spreads traffic over copies.'], ['Reverse proxy', 'Forwards requests to the right backend.']] }),
    recap: RC('Networking', {
      know: ['IPs, ports, localhost and 0.0.0.0.', 'How DNS resolves names, including inside Kubernetes.', 'What TLS and certificates protect.', 'What load balancers and reverse proxies do.', 'How to read connection refused, timeout, 502 and 504.'],
      mistakes: ['A container server listening on 127.0.0.1, unreachable from outside.', 'Disabling TLS checks.', 'Exposing databases to the internet.'],
      next: `<p>Back to the command line: <a href="#linux-overview">Linux &amp; Shell Overview</a>, or on to <a href="#docker-overview">Docker</a>.</p>` })
  };
  E.nginx = {
    overview: OV('Nginx', {
      what: `<p>A web server and reverse proxy that serves files and forwards requests.</p>`,
      why: `<p>Built frontends are just files; something must serve them fast, handle refreshes on app routes, and forward API calls.</p>`,
      life: `<p>A receptionist who hands out brochures (static files) and transfers calls to the right department (proxy).</p>`,
      terms: [['server block', 'Config for one site.'], ['location', 'Rules for a path.'], ['try_files', 'Look for a file, else fall back.'], ['proxy_pass', 'Forward to another server.']] }),
    recap: RC('Nginx', {
      know: ['Serving an SPA with a fallback to index.html.', 'Proxying /api with the right headers and timeouts.', 'How ingress-nginx is configured from Ingress objects.'],
      mistakes: ['No try_files fallback, so refresh gives 404.', 'Proxy timeouts shorter than slow endpoints.'],
      next: `<p>Run it at scale: <a href="#k8s-overview">Kubernetes Overview</a>.</p>` })
  };
  E.operations = {
    overview: OV('Production Operations', {
      what: `<p>The habits and safety nets that keep a live system healthy: environments, secrets, backups, recovery plans, flags and runbooks.</p>`,
      why: `<p>Shipping code is half the job. The other half is keeping it running, safely changing it, and recovering when things break.</p>`,
      life: `<p>Running an airline, not just building planes: maintenance schedules, checklists, spare parts and emergency drills.</p>`,
      terms: [['Environment', 'A separate copy of the system (dev, QA, prod).'], ['Secret rotation', 'Replacing a secret with a new one.'], ['RPO / RTO', 'Data you may lose / time you may be down.'], ['Feature flag', 'Switch a feature on or off without deploying.'], ['Runbook', 'Step-by-step guide for a known situation.']] }),
    recap: RC('Production Operations', {
      know: ['What each environment is for.', 'How to store, scope and rotate secrets.', 'Why restores must be practised.', 'RPO and RTO.', 'How feature flags separate deploy from release.', 'Why runbooks and on-call exist.'],
      mistakes: ['Testing directly in production.', 'Shared, never-rotated passwords.', 'Backups that were never restored.'],
      next: `<p>Put it all together: <a href="#zero2cloud-plan">Build It Yourself</a>.</p>` })
  };
})();

(function () {
  var H = window.SCHOOL_HELP, OV = H.OV, RC = H.RC, mistake = H.mistake;
  var E = window.SCHOOL_EXTRAS, S = window.SCHOOL_SCENARIOS;
  function L(href, text) { return '<a href="#' + href + '">' + text + '</a>'; }

  window.SCHOOL_TRACKS.push({ id: 'expert', name: 'Expert Level', topics: [

  /* =================== DESIGN PRINCIPLES & PATTERNS =================== */
  { id: 'patterns', name: 'Design Principles & Patterns', level: 'adv', blurb: 'SOLID, clean layers, the patterns you meet daily, code smells and safe refactoring.', lessons: [
  { id: 'principles', t: 'Everyday Principles',
    b: `<div class="tw"><table><tr><th>Principle</th><th>In simple words</th></tr>
<tr><td><b>KISS</b></td><td>Keep it simple. The simplest code that works is easiest to fix.</td></tr>
<tr><td><b>DRY</b></td><td>Don't repeat knowledge. One rule should live in one place.</td></tr>
<tr><td><b>YAGNI</b></td><td>You aren't gonna need it. Don't build for imagined futures.</td></tr>
<tr><td><b>Separation of concerns</b></td><td>Each part does one kind of job: UI shows, services decide, repositories store.</td></tr>
<tr><td><b>Fail fast</b></td><td>Detect bad input or config early and loudly.</td></tr></table></div>
<p>These pull against each other. DRY taken too far creates one giant shared helper that everything depends on. Good engineers balance them.</p>` },
  { id: 'solid', t: 'SOLID',
    b: `<ul><li><b>S</b>ingle responsibility: a class has one reason to change.</li><li><b>O</b>pen/closed: add behaviour by adding code, not by editing working code everywhere.</li><li><b>L</b>iskov substitution: a subtype must work wherever its parent works.</li><li><b>I</b>nterface segregation: small focused interfaces beat one huge one.</li><li><b>D</b>ependency inversion: depend on abstractions; let DI provide the real thing.</li></ul>
<div class="life"><b>Real-life example</b><p>A power socket (abstraction). Any device with the right plug works. The wall doesn't care whether it's a kettle or a laptop.</p></div>` },
  { id: 'gof', t: 'Patterns You Meet Daily',
    b: `<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Where you see it</th></tr>
<tr><td>Repository</td><td>Hide storage behind find/save methods</td><td>TypeORM repositories</td></tr>
<tr><td>Strategy</td><td>Swap an algorithm at runtime</td><td>Different log-backend vendors behind one interface</td></tr>
<tr><td>Observer</td><td>Subscribers react to events</td><td>RxJS, RabbitMQ consumers, SSE</td></tr>
<tr><td>Adapter</td><td>Make one interface look like another</td><td>Wrapping a third-party SDK</td></tr>
<tr><td>Decorator</td><td>Add behaviour around something</td><td>@Controller, interceptors</td></tr>
<tr><td>Factory</td><td>Central place to create objects</td><td>Module definitions like defineModule()</td></tr>
<tr><td>Middleware / chain</td><td>Pass a request through steps</td><td>Nest middleware, guards, pipes</td></tr></table></div>` },
  { id: 'layers', t: 'Clean Layers',
    b: `<ol class="flow"><li><span><b>Presentation</b>: controllers and components. Translate HTTP or clicks into calls.</span></li><li><span><b>Application</b>: services that run a use case ("create list").</span></li><li><span><b>Domain</b>: business rules that don't care about HTTP or SQL.</span></li><li><span><b>Infrastructure</b>: databases, queues, external APIs.</span></li></ol>
<p>Dependencies point inward: the domain never imports a controller. This keeps rules testable and lets you change a database or framework without rewriting the business.</p>` },
  { id: 'smells', t: 'Code Smells and Refactoring',
    b: `<p>A <b>code smell</b> is a sign something may be wrong: very long functions, huge files, copy-pasted blocks, many boolean flags, deep nesting, vague names.</p>
<p><b>Refactoring</b> changes structure without changing behaviour. Do it safely:</p>
<ol class="flow"><li><span>Make sure tests cover the behaviour.</span></li><li><span>Change in small steps; run tests after each.</span></li><li><span>Commit refactors separately from features.</span></li></ol>` }
  ]},

  /* =================== SYSTEM DESIGN =================== */
  { id: 'system-design', name: 'System Design', level: 'adv', blurb: 'Design systems that scale: requirements, estimates, caching, replicas, sharding, consistency.', lessons: [
  { id: 'approach', t: 'How to Approach a Design',
    b: `<ol class="flow"><li><span><b>Clarify requirements</b>: what must it do (functional) and how well (non-functional: speed, availability, security)?</span></li><li><span><b>Estimate</b>: users, requests per second, data size per year.</span></li><li><span><b>Draw the high-level boxes</b>: clients, API, services, databases, queues, caches.</span></li><li><span><b>Design the data</b>: tables, keys, access patterns.</span></li><li><span><b>Find the bottleneck</b> and scale that part.</span></li><li><span><b>Discuss trade-offs</b> and failure modes.</span></li></ol>` },
  { id: 'estimates', t: 'Back-of-the-Envelope Estimates',
    b: `<p>Rough numbers decide the design. Example for a task system:</p>
<ul><li>10,000 active users × 50 actions a day = 500,000 requests a day ≈ 6 per second on average; peaks maybe 10× = 60 per second. One well-built API pod handles that.</li><li>Each task row ≈ 1 KB × 5 million tasks a year ≈ 5 GB a year. Postgres handles it easily; audit logs may be 10× bigger and need partitioning.</li></ul>
<p>Useful facts: memory read ≈ nanoseconds, SSD read ≈ 0.1 ms, a same-region network call ≈ 1 ms, a cross-continent call ≈ 100 ms.</p>` },
  { id: 'scaling', t: 'Scaling Up and Out',
    b: `<ul><li><b>Vertical</b> (scale up): a bigger machine. Simple, but there's a ceiling.</li><li><b>Horizontal</b> (scale out): more copies behind a load balancer. Needs <b>stateless</b> services: no user data kept in a pod's memory.</li><li>Split read-heavy and write-heavy work; move slow work to queues.</li></ul>` },
  { id: 'data-scaling', t: 'Scaling the Database',
    b: `<div class="tw"><table><tr><th>Technique</th><th>What it does</th><th>Cost</th></tr>
<tr><td>Indexes</td><td>Fast lookups</td><td>Slower writes</td></tr>
<tr><td>Caching</td><td>Avoid repeated reads</td><td>Stale data risk</td></tr>
<tr><td>Read replicas</td><td>Copies that serve reads</td><td>Replicas lag slightly</td></tr>
<tr><td>Partitioning</td><td>Split a table by time or key on one server</td><td>Queries must include the key</td></tr>
<tr><td>Sharding</td><td>Split data across servers (e.g. by tenant)</td><td>Cross-shard queries are hard</td></tr>
<tr><td>Archiving</td><td>Move old data elsewhere</td><td>Old data is slower to reach</td></tr></table></div>` },
  { id: 'cap', t: 'Consistency, Availability and CAP',
    b: `<p>When a network splits a distributed system, it must choose: refuse some requests (stay <b>consistent</b>) or answer with possibly old data (stay <b>available</b>). That is the <b>CAP</b> trade-off.</p>
<ul><li><b>Strong consistency</b>: everyone sees the latest value. Needed for money, permissions.</li><li><b>Eventual consistency</b>: copies catch up in seconds. Fine for search, counters, dashboards.</li></ul>
<p>Choose per feature, not per system.</p>` },
  { id: 'walkthrough', t: 'Walkthrough: Design a Workflow Engine',
    b: `<p><b>Goal:</b> run business processes (steps, human tasks, timers) for many tenants.</p>
<ol class="flow"><li><span><b>API</b> accepts "start process" and stores a process instance row. Returns quickly.</span></li><li><span>It publishes "process.start" to a <b>queue</b>.</span></li><li><span><b>Workers</b> pick up steps, run them, store results, publish the next step.</span></li><li><span><b>Human tasks</b> are stored and offered to people through a task pool; completing one publishes an event.</span></li><li><span><b>Timers</b> live in a sorted set; a scheduler claims due ones and publishes work.</span></li><li><span><b>Failures</b> retry with delay, then go to a dead-letter queue for replay.</span></li><li><span><b>Every</b> table and message carries the tenant.</span></li></ol>
<p>That is the shape of many real workflow platforms: api role, runtime role, RabbitMQ, Redis timers, Postgres, dead letters.</p>` }
  ]},

  /* =================== DISTRIBUTED ARCHITECTURE =================== */
  { id: 'architecture', name: 'Distributed Architecture', level: 'adv', blurb: 'Monolith vs microservices, boundaries, sync vs async, sagas, outbox, CQRS.', lessons: [
  { id: 'styles', t: 'Monolith, Modular Monolith, Microservices',
    b: `<div class="tw"><table><tr><th>Style</th><th>Good</th><th>Hard</th></tr>
<tr><td>Monolith</td><td>Simple to build, deploy and debug</td><td>Grows tangled without rules</td></tr>
<tr><td>Modular monolith</td><td>One deploy, but strict module boundaries</td><td>Needs discipline and tooling</td></tr>
<tr><td>Microservices</td><td>Teams deploy independently, scale parts separately</td><td>Network failures, distributed data, many deploys</td></tr></table></div>
<p>Most teams should start modular and split only when a real need appears.</p>` },
  { id: 'boundaries', t: 'Finding Good Boundaries',
    b: `<p><b>Domain-Driven Design</b> calls a boundary a <b>bounded context</b>: an area of the business with its own words and rules (process engine, task distribution, scheduling, audit).</p>
<ul><li>Each context owns its data. Others ask through an API or events, never by reading its tables.</li><li>A good boundary means most changes stay inside one module.</li></ul>` },
  { id: 'communication', t: 'Sync vs Async Communication',
    b: `<ul><li><b>Synchronous</b> (HTTP call): simple, immediate answer. But if the other side is slow or down, you are too. Chains of calls multiply failure.</li><li><b>Asynchronous</b> (events/queues): the sender continues; the receiver catches up. More resilient, but harder to follow and eventually consistent.</li></ul>
<p>Rule of thumb: ask synchronously when you need an answer now; announce asynchronously when something happened.</p>
<p>For sync calls always set <b>timeouts</b>, <b>retries with backoff</b> for safe operations, and a <b>circuit breaker</b> that stops calling a failing service for a while.</p>` },
  { id: 'sagas', t: 'Sagas and Distributed Transactions',
    b: `<p>You can't wrap two services' databases in one transaction. A <b>saga</b> is a chain of local transactions, each with a <b>compensating action</b> if a later step fails.</p>
<ol class="flow"><li><span>Reserve stock → success.</span></li><li><span>Charge card → fails.</span></li><li><span>Compensate: release stock.</span></li></ol>` },
  { id: 'outbox', t: 'Outbox and Inbox',
    b: `<ul><li><b>Outbox</b>: write the event to an outbox table in the same transaction as the data; a relay publishes it. No lost or phantom events.</li><li><b>Inbox</b>: the consumer records processed message ids so redeliveries are ignored.</li></ul>
<p>Together they give "effectively once" processing on top of at-least-once delivery.</p>` },
  { id: 'cqrs', t: 'CQRS and Event Sourcing',
    b: `<ul><li><b>CQRS</b> (Command Query Responsibility Segregation): write model and read model are different. Writes go to normalised tables; reads come from a shape built for the screen (a view, a search index).</li><li><b>Event sourcing</b>: store every change as an event and rebuild state by replaying them. Powerful for audit, but complex. Use only when history is the product.</li></ul>` }
  ]},

  /* =================== PERFORMANCE =================== */
  { id: 'performance', name: 'Performance & Scalability', level: 'adv', blurb: 'Measure first: percentiles, profiling, load testing, caching, rate limits and backpressure.', lessons: [
  { id: 'measure', t: 'Measure First: Percentiles',
    b: `<p>Averages hide pain. Use <b>percentiles</b>:</p>
<ul><li><b>p50</b>: half of requests are faster than this.</li><li><b>p95</b> / <b>p99</b>: the slow tail that real users feel every day.</li></ul>
<p>Never optimise on a hunch. Find the slowest real path with traces, fix it, and measure again.</p>` },
  { id: 'profiling', t: 'Profiling',
    b: `<ul><li><b>Backend</b>: start Node with <code>--inspect</code> and record a CPU profile in Chrome DevTools; or read trace spans to find the slow step.</li><li><b>Frontend</b>: DevTools → Performance; record a slow interaction and look for long tasks.</li><li><b>Database</b>: <code>EXPLAIN ANALYZE</code> and the slow-query log.</li></ul>` },
  { id: 'load', t: 'Load Testing',
    b: `<p>A <b>load test</b> sends many requests to see where the system breaks, before users do.</p>`,
    ex: { l: 'js', c: `
// k6 script: k6 run load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = { vus: 50, duration: '2m', thresholds: { http_req_duration: ['p(95)<500'] } };

export default function () {
  const res = http.get('http://localhost:3000/api/tasks');
  check(res, { 'status is 200': (r) => r.status === 200 });
  sleep(1);
}` } },
  { id: 'caching', t: 'Caching Strategies',
    b: `<div class="tw"><table><tr><th>Layer</th><th>Example</th></tr><tr><td>Browser</td><td>Hashed JS files cached for a year</td></tr><tr><td>CDN / proxy</td><td>Static files near the user</td></tr><tr><td>Application</td><td>In-memory map for rarely changing config</td></tr><tr><td>Shared cache</td><td>Redis for data many pods read</td></tr><tr><td>Database</td><td>Materialised views for heavy reports</td></tr></table></div>
<p>"There are only two hard things: cache invalidation and naming things." Every cache needs a TTL and an invalidation rule.</p>` },
  { id: 'protect', t: 'Rate Limits, Backpressure and Bulkheads',
    b: `<ul><li><b>Rate limiting</b>: cap requests per user or tenant so one can't overload everyone.</li><li><b>Backpressure</b>: when consumers fall behind, slow the producers (queue limits, prefetch) instead of crashing.</li><li><b>Bulkheads</b>: separate pools so one slow dependency can't use every connection.</li><li><b>Timeouts everywhere</b>: a call without a timeout can hold resources forever.</li></ul>` }
  ]},

  /* =================== INFRASTRUCTURE AS CODE =================== */
  { id: 'iac', name: 'Infrastructure as Code', level: 'adv', blurb: 'Create cloud resources from reviewed code: Terraform, state, modules and GitOps.', lessons: [
  { id: 'why', t: 'Why Infrastructure as Code',
    b: `<p>Clicking resources together in a cloud portal can't be reviewed, repeated or undone. <b>Infrastructure as Code (IaC)</b> describes clusters, databases and networks in files kept in git.</p>
<ul><li>Every change is reviewed in a PR.</li><li>Environments are identical copies.</li><li>Disaster recovery = re-run the code.</li></ul>` },
  { id: 'terraform', t: 'Terraform Basics',
    b: `<p><b>Terraform</b> reads <code>.tf</code> files and makes the cloud match them.</p>`,
    ex: { l: 'hcl', c: `
terraform {
  required_providers { azurerm = { source = "hashicorp/azurerm" } }
}
provider "azurerm" { features {} }

resource "azurerm_resource_group" "rg" {
  name     = "rg-tasks-dev"
  location = "westeurope"
}

resource "azurerm_container_registry" "acr" {
  name                = "tasksdevacr"
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
}` } },
  { id: 'workflow', t: 'Plan, Apply and State',
    b: `<ol class="flow"><li><span><code>terraform init</code>: download providers.</span></li><li><span><code>terraform plan</code>: show exactly what will be created, changed or <b>destroyed</b>. Read it every time.</span></li><li><span><code>terraform apply</code>: make the changes.</span></li></ol>
<p>Terraform remembers what it created in a <b>state file</b>. Store it remotely (a cloud storage bucket with locking), never on a laptop, and never commit it: it can contain secrets.</p>` },
  { id: 'gitops', t: 'GitOps',
    b: `<p>With <b>GitOps</b>, git is the single source of truth for what runs. A tool in the cluster (Argo CD, Flux) watches a repository and applies any change automatically. Deploying = merging a PR; rolling back = reverting it.</p>` }
  ]},

  /* =================== ADVANCED KUBERNETES =================== */
  { id: 'k8s-advanced', name: 'Advanced Kubernetes', level: 'adv', blurb: 'RBAC, network policies, quotas, PDBs, StatefulSets, Jobs, CronJobs and operators.', lessons: [
  { id: 'rbac', t: 'RBAC and Service Accounts',
    b: `<p>Pods talk to the Kubernetes API as a <b>service account</b>. <b>RBAC</b> rules (Role, RoleBinding) say what it may do. Give the minimum: most apps need no Kubernetes permissions at all.</p>` },
  { id: 'netpol', t: 'Network Policies, Quotas and Limits',
    b: `<ul><li><b>NetworkPolicy</b>: firewall rules between pods. Default-deny, then allow only what's needed.</li><li><b>ResourceQuota</b>: total CPU/memory a namespace may use.</li><li><b>LimitRange</b>: default and max resources per pod.</li></ul>
<p>Together they sandbox untrusted workloads.</p>` },
  { id: 'pdb', t: 'PodDisruptionBudgets and Rollout Safety',
    b: `<p>Nodes are drained for upgrades. A <b>PDB</b> says "keep at least N pods of this app running", so a drain can't take them all at once. Combine with readiness probes and <code>maxUnavailable</code> for safe rollouts.</p>` },
  { id: 'workloads', t: 'StatefulSets, Jobs and CronJobs',
    b: `<div class="tw"><table><tr><th>Kind</th><th>For</th></tr><tr><td>Deployment</td><td>Stateless apps (APIs, workers)</td></tr><tr><td>StatefulSet</td><td>Apps needing stable names and disks (databases, brokers)</td></tr><tr><td>Job</td><td>Run once to completion (migrations)</td></tr><tr><td>CronJob</td><td>Run on a schedule</td></tr><tr><td>DaemonSet</td><td>One pod per node (log agents)</td></tr></table></div>
<p>Most teams run databases as managed cloud services rather than StatefulSets.</p>` },
  { id: 'operators', t: 'Operators and Custom Resources',
    b: `<p>An <b>operator</b> is a program in the cluster that manages a complex app (a database, a message broker) using <b>custom resources</b>: you write "I want a 3-node Postgres", and it handles creation, failover and backups.</p>` }
  ]},

  /* =================== SRE =================== */
  { id: 'sre', name: 'Site Reliability Engineering', level: 'adv', blurb: 'Error budgets, toil, capacity planning, chaos testing and blameless postmortems.', lessons: [
  { id: 'budgets', t: 'SLOs and Error Budgets in Practice',
    b: `<p>An SLO of 99.9% availability over 30 days allows about <b>43 minutes</b> of failure. That allowance is the <b>error budget</b>.</p>
<ul><li>Budget left: ship features faster.</li><li>Budget spent: pause risky releases, focus on reliability.</li></ul>
<p>The budget turns "reliability vs speed" arguments into a number everyone agreed on.</p>` },
  { id: 'toil', t: 'Toil and Automation',
    b: `<p><b>Toil</b> is manual, repetitive work that grows with the system: restarting pods by hand, replaying the same queue every week. Measure it and automate it away; aim to keep it under half of an engineer's time.</p>` },
  { id: 'capacity', t: 'Capacity Planning',
    b: `<ol class="flow"><li><span>Measure today's peak use of CPU, memory, connections and queue depth.</span></li><li><span>Forecast growth (new customers, seasonal peaks like month end).</span></li><li><span>Load-test to find the breaking point.</span></li><li><span>Keep headroom (for example 30–50%) and plan scaling before you need it.</span></li></ol>` },
  { id: 'chaos', t: 'Chaos Engineering',
    b: `<p>Break things on purpose, in a controlled way, to prove the system survives: kill pods, add latency to the database, stop RabbitMQ for a minute. Start in a test environment, with a hypothesis ("users see no errors") and a stop button.</p>` },
  { id: 'postmortem', t: 'Blameless Postmortems',
    b: `<p>After every serious incident, write a <b>postmortem</b>:</p>
<ol class="flow"><li><span>Timeline: what happened, minute by minute.</span></li><li><span>Impact: who was affected and for how long.</span></li><li><span>Root causes: usually several, technical and process.</span></li><li><span>What went well and what didn't.</span></li><li><span>Action items with owners and dates.</span></li></ol>
<p><b>Blameless</b> means asking "how did the system allow this?", not "who did it?". People only report problems honestly when it is safe to.</p>` }
  ]},

  /* =================== DEVSECOPS =================== */
  { id: 'devsecops', name: 'DevSecOps', level: 'adv', blurb: 'Security built into the pipeline: threat models, scanning, SBOMs, supply chain and audit.', lessons: [
  { id: 'shift-left', t: 'Shift Security Left',
    b: `<p>Finding a security bug in design costs minutes; in production it can cost the company. <b>DevSecOps</b> puts security checks into every stage: design, code, build, deploy and run.</p>` },
  { id: 'threat', t: 'Threat Modelling with STRIDE',
    b: `<p>For each new feature, ask what could go wrong:</p>
<div class="tw"><table><tr><th>Threat</th><th>Question</th></tr>
<tr><td><b>S</b>poofing</td><td>Can someone pretend to be another user or service?</td></tr>
<tr><td><b>T</b>ampering</td><td>Can data be changed in transit or at rest?</td></tr>
<tr><td><b>R</b>epudiation</td><td>Can someone deny they did it? (Is it audited?)</td></tr>
<tr><td><b>I</b>nformation disclosure</td><td>Can data leak to the wrong tenant or logs?</td></tr>
<tr><td><b>D</b>enial of service</td><td>Can one user exhaust resources?</td></tr>
<tr><td><b>E</b>levation of privilege</td><td>Can a user gain admin rights?</td></tr></table></div>` },
  { id: 'scanning', t: 'Automated Scanning',
    b: `<ul><li><b>Dependency scanning (SCA)</b>: known vulnerabilities in npm packages (<code>npm audit</code>, Dependabot, Snyk).</li><li><b>Static analysis (SAST)</b>: risky code patterns (injection, unsafe eval).</li><li><b>Secret scanning</b>: passwords committed by mistake.</li><li><b>Container scanning</b>: vulnerable OS packages in images (Trivy).</li><li><b>DAST</b>: attack the running app in a test environment.</li></ul>`,
    ex: { l: 'bash', c: `
npm audit --omit=dev
trivy image tasks-api:1` } },
  { id: 'supply-chain', t: 'Supply Chain Security',
    b: `<ul><li>Pin exact versions with a lockfile and install with frozen lockfiles.</li><li>Use trusted, pinned base images.</li><li>Generate an <b>SBOM</b> (software bill of materials): the list of everything inside an image.</li><li>Sign images and only deploy signed ones.</li><li>Use a private registry and feed for internal packages.</li></ul>` },
  { id: 'audit', t: 'Audit Logs and Least Privilege',
    b: `<p>An <b>audit log</b> records who did what, when, to which record. It answers "who changed this?" and supports security investigations and compliance. Combine it with least privilege for people, services and pipelines.</p>` }
  ]},

  /* =================== TECH LEAD SKILLS =================== */
  { id: 'lead', name: 'Tech Lead Skills', level: 'adv', blurb: 'Design docs, reviews at scale, estimates, tech debt, mentoring and incident communication.', lessons: [
  { id: 'design-docs', t: 'Writing Design Documents',
    b: `<p>Before big work, write a short design doc and get feedback:</p>
<ol class="flow"><li><span>Problem and goals (and non-goals).</span></li><li><span>Proposed design with a diagram.</span></li><li><span>Alternatives considered and why not.</span></li><li><span>Data, API and migration changes.</span></li><li><span>Risks, rollout and rollback plan.</span></li><li><span>Open questions.</span></li></ol>
<p>Writing it forces clear thinking; reviewers catch problems when they are cheapest to fix.</p>` },
  { id: 'reviews', t: 'Code Review That Scales',
    b: `<ul><li>Review for correctness, security, tenant safety, error handling and tests first; style last (let linters handle style).</li><li>Be specific and kind: say what and why, suggest a fix.</li><li>Separate "must fix" from "nit".</li><li>Turn repeated review comments into lint rules or checklists.</li></ul>` },
  { id: 'estimates', t: 'Estimating and Planning',
    b: `<ul><li>Break work into pieces small enough to finish in a day or two.</li><li>Estimate in ranges, and name the unknowns.</li><li>Do the riskiest part first (a spike) to shrink uncertainty.</li><li>Re-plan openly when you learn something new.</li></ul>` },
  { id: 'debt', t: 'Managing Technical Debt',
    b: `<p><b>Tech debt</b> is the extra cost of changing code because of past shortcuts. Some is fine; unmanaged debt slows everything.</p>
<ul><li>Write it down with its cost ("every new field takes 2 extra days").</li><li>Pay it where you're already working.</li><li>Use baselines so it can't grow.</li></ul>` },
  { id: 'mentoring', t: 'Mentoring and Communication',
    b: `<ul><li>Pair on real tickets; let the learner drive.</li><li>Ask questions before giving answers.</li><li>In incidents: one channel, regular short updates, clear owner, plain language for non-engineers.</li></ul>` }
  ]},

  /* =================== YOUR LEARNING CURVE =================== */
  { id: 'curve', name: 'Your Learning Curve', level: 'beg', blurb: 'Every topic mapped to five levels, from Beginner to Architect, with a self-check and a plan.', lessons: [
  { id: 'how', t: 'How the Learning Curve Works',
    b: `<p>Learning to build and run software goes through five levels. Each level builds on the one before. Use the next lessons as a checklist: when you can do everything on a level <b>without looking it up</b>, move to the next.</p>
<div class="tw"><table><tr><th>Level</th><th>You can…</th><th>Typical time</th></tr>
<tr><td><b>1 · Beginner</b></td><td>Set up a machine, run the app, understand the parts</td><td>Weeks 1–4</td></tr>
<tr><td><b>2 · Junior</b></td><td>Fix small bugs and build small features with help</td><td>Months 2–6</td></tr>
<tr><td><b>3 · Mid-level</b></td><td>Deliver whole features front to back alone, including tests and deploy</td><td>Months 6–18</td></tr>
<tr><td><b>4 · Senior</b></td><td>Own a system in production: design, scale, secure, operate</td><td>Years 2–4</td></tr>
<tr><td><b>5 · Lead / Architect</b></td><td>Shape systems and teams; make trade-offs others build on</td><td>Years 4+</td></tr></table></div>
<p>Times are rough guides for someone practising every week. Everyone moves at their own pace.</p>` },

  { id: 'level-1', t: 'Level 1 · Beginner',
    b: `<p><b>Goal:</b> understand what all the parts are and set up your laptop.</p>
<ul><li>Explain frontend, backend, database, server and cloud: ` + L('basics-big-picture', 'How Software Works') + `</li>
<li>Use the terminal and an editor: ` + L('basics-terminal', 'Terminal') + `, ` + L('basics-editor', 'VS Code') + `</li>
<li>Install your toolkit: ` + L('setup-what', 'Install Your Toolkit') + `</li>
<li>Read errors and ask for help well: ` + L('basics-errors', 'Reading Errors') + `</li>
<li>Read and write basic HTML and CSS: ` + L('html-overview', 'HTML') + `, ` + L('css-overview', 'CSS') + `</li>
<li>Write simple JavaScript: ` + L('js-overview', 'JavaScript') + `</li>
<li>Read a request in DevTools: ` + L('web-overview', 'Web &amp; HTTP') + `</li>
<li>Commit and push with git: ` + L('git-overview', 'Git') + `</li></ul>
<div class="step-box"><b>You are ready for Level 2 when</b><p>you can set up a new laptop from scratch and explain what each running program does.</p></div>` },

  { id: 'level-2', t: 'Level 2 · Junior Developer',
    b: `<p><b>Goal:</b> fix bugs and build small features with guidance.</p>
<ul><li>TypeScript types, interfaces and generics: ` + L('ts-overview', 'TypeScript') + `</li>
<li>Angular components, signals, services, routing, forms: ` + L('angular-overview', 'Angular') + `, ` + L('rxjs-overview', 'RxJS') + `</li>
<li>Node basics and the event loop: ` + L('node-overview', 'Node.js') + `</li>
<li>NestJS controllers, services, DTOs, errors: ` + L('nestjs-overview', 'NestJS') + `</li>
<li>SQL queries, joins and transactions: ` + L('sql-overview', 'SQL') + `</li>
<li>The shell, pipes and scripts: ` + L('linux-overview', 'Linux &amp; Shell') + `</li>
<li>Networking basics: ` + L('networking-overview', 'Networking') + `</li>
<li>The daily workflow: ` + L('workflow-ticket', 'A Developer\'s Day') + `</li>
<li>Unit tests: ` + L('testing-overview', 'Testing &amp; QA') + `</li></ul>
<div class="step-box"><b>You are ready for Level 3 when</b><p>you have shipped several tickets that passed QA first time, each with tests.</p></div>` },

  { id: 'level-3', t: 'Level 3 · Mid-Level Full-Stack Developer',
    b: `<p><b>Goal:</b> deliver a feature end to end on your own.</p>
<ul><li>API design and compatibility: ` + L('api-overview', 'API Design') + `</li>
<li>Postgres types, migrations and query plans: ` + L('postgres-overview', 'PostgreSQL') + `, ` + L('typeorm-overview', 'TypeORM') + `</li>
<li>Queues, retries, idempotency: ` + L('rabbitmq-overview', 'RabbitMQ') + `</li>
<li>Caching and search: ` + L('redis-overview', 'Redis') + `, ` + L('search-overview', 'Search') + `</li>
<li>Auth, permissions and tenant isolation: ` + L('security-overview', 'Security &amp; Auth') + `</li>
<li>Frontend performance and builds: ` + L('fe-tooling-overview', 'Build Tools &amp; Performance') + `</li>
<li>Docker and Compose: ` + L('docker-overview', 'Docker') + `, ` + L('nginx-overview', 'Nginx') + `</li>
<li>CI pipelines: ` + L('cicd-overview', 'CI/CD') + `</li>
<li>Build the full project: ` + L('zero2cloud-plan', 'Build It Yourself') + `</li></ul>
<div class="step-box"><b>You are ready for Level 4 when</b><p>you can take a ticket that touches UI, API, database and events, deliver it with tests, and verify it after deploy, without help.</p></div>` },

  { id: 'level-4', t: 'Level 4 · Senior Engineer',
    b: `<p><b>Goal:</b> own systems in production.</p>
<ul><li>Kubernetes, Helm and the cloud: ` + L('k8s-overview', 'Kubernetes') + `, ` + L('helm-overview', 'Helm') + `, ` + L('azure-overview', 'Cloud &amp; Azure') + `</li>
<li>Observability and incidents: ` + L('observability-overview', 'Observability') + `, ` + L('operations-overview', 'Production Operations') + `</li>
<li>Design principles and patterns: ` + L('patterns-overview', 'Design Principles &amp; Patterns') + `</li>
<li>Performance and load testing: ` + L('performance-overview', 'Performance &amp; Scalability') + `</li>
<li>Security in the pipeline: ` + L('devsecops-overview', 'DevSecOps') + `</li>
<li>Advanced Kubernetes: ` + L('k8s-advanced-overview', 'Advanced Kubernetes') + `</li>
<li>Every "In Real Life" lesson: you can handle each scenario yourself.</li></ul>
<div class="step-box"><b>You are ready for Level 5 when</b><p>you have led an incident, written a design others built on, and made a system measurably faster or more reliable.</p></div>` },

  { id: 'level-5', t: 'Level 5 · Tech Lead / Architect',
    b: `<p><b>Goal:</b> shape systems and help others grow.</p>
<ul><li>System design and estimates: ` + L('system-design-overview', 'System Design') + `</li>
<li>Architecture styles, boundaries, sagas, outbox, CQRS: ` + L('architecture-overview', 'Distributed Architecture') + `</li>
<li>Infrastructure as Code and GitOps: ` + L('iac-overview', 'Infrastructure as Code') + `</li>
<li>Reliability engineering: ` + L('sre-overview', 'SRE') + `</li>
<li>Design docs, reviews, estimates, tech debt, mentoring: ` + L('lead-overview', 'Tech Lead Skills') + `</li></ul>
<p>At this level, learning never ends. Read design docs from other teams, review widely, and teach what you know.</p>` },

  { id: 'self-check', t: 'Self-Check: Where Am I?',
    b: `<p>Answer honestly. The first level where you answer "no" to any line is where you should focus.</p>
<h3>Level 1</h3><ul><li>Can I set up my laptop from nothing and run a project?</li><li>Can I explain what happens when I click Save?</li></ul>
<h3>Level 2</h3><ul><li>Can I find the code behind any screen in under 10 minutes?</li><li>Can I add an endpoint with a DTO and a test?</li></ul>
<h3>Level 3</h3><ul><li>Can I write a safe migration and explain expand/contract?</li><li>Can I explain why consumers must be idempotent?</li><li>Can I build and run the whole app in Docker?</li></ul>
<h3>Level 4</h3><ul><li>Can I debug a CrashLoopBackOff from logs and events?</li><li>Can I find a slow query from a trace?</li><li>Can I roll back a bad release calmly?</li></ul>
<h3>Level 5</h3><ul><li>Can I design a new subsystem, estimate it and defend the trade-offs?</li><li>Can I run a blameless postmortem?</li></ul>` },

  { id: 'plan', t: 'Your 12-Month Plan',
    b: `<div class="tw"><table><tr><th>Months</th><th>Focus</th><th>Proof you did it</th></tr>
<tr><td>1</td><td>Stage 0 and Foundations</td><td>Your toolkit works; you explain every part</td></tr>
<tr><td>2–3</td><td>TypeScript, Angular, RxJS, Testing</td><td>Frontend tickets shipped with tests</td></tr>
<tr><td>4–5</td><td>Node, NestJS, API Design, SQL, Postgres</td><td>A backend ticket: endpoint + migration + tests</td></tr>
<tr><td>6</td><td>Build It Yourself, lessons 1–7</td><td>Task app running in Docker</td></tr>
<tr><td>7–8</td><td>RabbitMQ, Redis, Search, Security</td><td>A feature with an event and a cross-tenant test</td></tr>
<tr><td>9</td><td>Build It Yourself, lessons 8–11</td><td>Task app on Kubernetes with CI</td></tr>
<tr><td>10–11</td><td>Kubernetes, Helm, Observability, Operations</td><td>You debugged a real issue from traces and logs</td></tr>
<tr><td>12</td><td>Expert Level topics</td><td>A short design doc for a real improvement</td></tr></table></div>
<p>Spend about 5 hours a week. Do every Practice step and every In Real Life scenario in your head: "what would I do first?".</p>` }
  ]}
  ]});

  /* ---------- overviews and recaps ---------- */
  E.patterns = {
    overview: OV('Design Principles & Patterns', { what: `<p>Proven ways to organise code so it stays easy to read, test and change as it grows.</p>`, why: `<p>Code is read far more often than written. Good structure makes the next change cheap; bad structure makes every change risky.</p>`, life: `<p>A well-organised kitchen: everything has a place, tools are standard, and any cook can step in.</p>`, terms: [['SOLID', 'Five principles for class design.'], ['Pattern', 'A named, reusable solution to a common problem.'], ['Layer', 'A level of responsibility (UI, application, domain, infrastructure).'], ['Code smell', 'A sign that code may need restructuring.'], ['Refactoring', 'Changing structure without changing behaviour.']] }),
    recap: RC('Design Principles & Patterns', { know: ['KISS, DRY, YAGNI and their balance.', 'SOLID with real examples.', 'Repository, strategy, observer, adapter, decorator, factory.', 'Clean layers with inward dependencies.', 'Safe refactoring with tests.'], mistakes: ['Abstracting before you have two real cases.', 'Mixing refactors and features in one PR.'], next: `<p>Design whole systems: <a href="#system-design-overview">System Design</a>.</p>` })
  };
  E['system-design'] = {
    overview: OV('System Design', { what: `<p>Deciding how the big pieces of a system fit together so it meets its needs for scale, speed, reliability and cost.</p>`, why: `<p>The wrong high-level choice costs months to undo. A few hours of design and rough numbers avoid that.</p>`, life: `<p>An architect planning a building before anyone pours concrete: how many people, which floors, where the lifts and fire exits go.</p>`, terms: [['Functional requirement', 'What it must do.'], ['Non-functional requirement', 'How well: speed, availability, security.'], ['Stateless', 'Keeps no user data in memory between requests.'], ['Replica', 'A copy of a database for reads.'], ['Shard', 'A slice of data on its own server.'], ['CAP', 'The consistency vs availability trade-off.']] }),
    recap: RC('System Design', { know: ['A repeatable approach to any design.', 'Quick estimates of load and data size.', 'Vertical vs horizontal scaling.', 'Database scaling options and their costs.', 'Choosing consistency per feature.'], mistakes: ['Designing for a million users on day one.', 'Ignoring failure modes.', 'No numbers behind decisions.'], next: `<p><a href="#architecture-overview">Distributed Architecture</a>.</p>` })
  };
  E.architecture = {
    overview: OV('Distributed Architecture', { what: `<p>How to split a system into parts that communicate reliably over a network.</p>`, why: `<p>As products and teams grow, one codebase or one database stops scaling for people or load. Splitting well is powerful; splitting badly multiplies problems.</p>`, life: `<p>A company's departments. Clear responsibilities and good handovers make it work; unclear ones create endless meetings.</p>`, terms: [['Microservice', 'A small independently deployed service.'], ['Bounded context', 'An area with its own model and words.'], ['Saga', 'A chain of local transactions with compensation.'], ['Outbox / inbox', 'Reliable publish / duplicate-safe consume.'], ['CQRS', 'Separate write and read models.'], ['Circuit breaker', 'Stops calling a failing dependency for a while.']] }),
    recap: RC('Distributed Architecture', { know: ['Monolith vs modular monolith vs microservices.', 'Bounded contexts and data ownership.', 'Sync vs async communication and resilience patterns.', 'Sagas, outbox, inbox.', 'CQRS and when event sourcing is worth it.'], mistakes: ['Microservices sharing one database.', 'Long chains of synchronous calls.', 'No timeouts or circuit breakers.'], next: `<p><a href="#performance-overview">Performance &amp; Scalability</a>.</p>` })
  };
  E.performance = {
    overview: OV('Performance & Scalability', { what: `<p>Making systems fast for one user and still fast for many.</p>`, why: `<p>Slow systems lose users and cost more to run. But optimising the wrong thing wastes time, so measurement comes first.</p>`, life: `<p>A traffic engineer: count the cars, find the one junction that jams, fix that, and count again.</p>`, terms: [['Latency', 'Time for one request.'], ['Throughput', 'Requests handled per second.'], ['p95 / p99', 'The slow tail of requests.'], ['Load test', 'Simulated traffic to find limits.'], ['Backpressure', 'Slowing producers when consumers lag.']] }),
    recap: RC('Performance & Scalability', { know: ['Percentiles over averages.', 'Profiling backend, frontend and database.', 'Writing a load test with thresholds.', 'Caching at the right layer.', 'Rate limits, backpressure, bulkheads, timeouts.'], mistakes: ['Optimising without measuring.', 'Caches without invalidation.', 'Load testing production by surprise.'], next: `<p><a href="#iac-overview">Infrastructure as Code</a>.</p>` })
  };
  E.iac = {
    overview: OV('Infrastructure as Code', { what: `<p>Describing cloud infrastructure in versioned files and letting tools create it.</p>`, why: `<p>Clicked-together infrastructure can't be reviewed, repeated or recovered reliably.</p>`, life: `<p>A recipe instead of cooking from memory: anyone can make the same dish again.</p>`, terms: [['Terraform', 'Popular IaC tool.'], ['Provider', 'Plugin for a cloud (azurerm).'], ['Plan / apply', 'Preview / execute changes.'], ['State', 'Terraform\'s record of what exists.'], ['GitOps', 'Git as the source of truth for deployments.']] }),
    recap: RC('Infrastructure as Code', { know: ['Why IaC beats clicking.', 'A basic Terraform file.', 'init, plan, apply and remote state.', 'GitOps deploy and rollback by PR.'], mistakes: ['Applying without reading the plan.', 'State files on laptops or in git.'], next: `<p><a href="#k8s-advanced-overview">Advanced Kubernetes</a>.</p>` })
  };
  E['k8s-advanced'] = {
    overview: OV('Advanced Kubernetes', { what: `<p>The Kubernetes features that keep shared clusters secure, fair and safe to operate.</p>`, why: `<p>Basic deployments get you running. Production clusters also need permissions, isolation, safe maintenance and the right workload types.</p>`, life: `<p>Building rules in a shared office tower: access cards per floor, power limits per tenant, and fire drills.</p>`, terms: [['RBAC', 'Who may do what in the cluster.'], ['NetworkPolicy', 'Pod-to-pod firewall.'], ['ResourceQuota / LimitRange', 'Namespace and pod resource limits.'], ['PDB', 'Minimum pods kept during maintenance.'], ['StatefulSet', 'Workload with stable identity and storage.'], ['Operator', 'Automation for a complex app.']] }),
    recap: RC('Advanced Kubernetes', { know: ['Least-privilege service accounts.', 'Network policies, quotas and limits for isolation.', 'PDBs for safe node maintenance.', 'Choosing Deployment, StatefulSet, Job, CronJob or DaemonSet.', 'What operators do.'], mistakes: ['Cluster-admin for apps.', 'No PDB on critical services.'], next: `<p><a href="#sre-overview">Site Reliability Engineering</a>.</p>` })
  };
  E.sre = {
    overview: OV('SRE', { what: `<p>Site Reliability Engineering applies software engineering to operations: reliability is measured, budgeted and automated.</p>`, why: `<p>Without shared numbers, teams argue between "ship faster" and "be careful". SRE gives both sides one agreed target.</p>`, life: `<p>An airline safety programme: measured targets, checklists, drills and honest reviews after every incident.</p>`, terms: [['Error budget', 'Allowed unreliability within the SLO.'], ['Toil', 'Manual, repetitive operational work.'], ['Capacity planning', 'Staying ahead of growth.'], ['Chaos engineering', 'Controlled failure experiments.'], ['Postmortem', 'Written incident review.']] }),
    recap: RC('SRE', { know: ['Error budgets turn reliability into a number.', 'Automating toil.', 'Capacity planning with headroom.', 'Safe chaos experiments.', 'Blameless postmortems with owned actions.'], mistakes: ['Blaming people instead of fixing systems.', 'Postmortem actions with no owner.'], next: `<p><a href="#devsecops-overview">DevSecOps</a>.</p>` })
  };
  E.devsecops = {
    overview: OV('DevSecOps', { what: `<p>Building security into every stage of delivery instead of checking it at the end.</p>`, why: `<p>Most breaches come from known weaknesses: outdated packages, leaked secrets, missing checks. Automation catches them early and every time.</p>`, life: `<p>Airport security at every gate, not just one guard at the exit.</p>`, terms: [['Threat model', 'Structured "what could go wrong".'], ['SCA / SAST / DAST', 'Package, code and runtime scanning.'], ['SBOM', 'List of everything inside a build.'], ['Supply chain', 'Everything your software depends on.'], ['Audit log', 'Record of who did what.']] }),
    recap: RC('DevSecOps', { know: ['Shift-left security.', 'STRIDE threat modelling.', 'Dependency, code, secret and image scanning.', 'Supply chain protections and SBOMs.', 'Audit logs and least privilege.'], mistakes: ['Ignoring scanner results until release.', 'Shared pipeline credentials with broad rights.'], next: `<p><a href="#lead-overview">Tech Lead Skills</a>.</p>` })
  };
  E.lead = {
    overview: OV('Tech Lead Skills', { what: `<p>The non-coding skills that let one engineer multiply a whole team's output.</p>`, why: `<p>At senior levels, your biggest impact comes from good decisions, clear writing and helping others, not only from your own code.</p>`, life: `<p>A football captain: still plays, but also reads the game, organises the team and keeps everyone calm.</p>`, terms: [['Design doc / RFC', 'A written proposal for review.'], ['Spike', 'A short experiment to reduce uncertainty.'], ['Tech debt', 'The cost of past shortcuts.'], ['Nit', 'A minor, optional review comment.']] }),
    recap: RC('Tech Lead Skills', { know: ['How to write and review a design doc.', 'Reviews that focus on what matters.', 'Estimating with ranges and spikes.', 'Managing tech debt visibly.', 'Mentoring and incident communication.'], mistakes: ['Big work with no written design.', 'Reviews full of style nits and no real feedback.'], next: `<p>See where you stand: <a href="#curve-how">Your Learning Curve</a>.</p>` })
  };

  /* ---------- scenarios ---------- */
  S.patterns = [
    { t: 'A "simple" change touches 40 files', s: 'Adding one field to a list requires edits in 40 places.', h: ['Find the duplication: the same mapping copied in many services.', 'Extract one shared mapper with tests.', 'Replace the copies one PR at a time.'] }
  ];
  S['system-design'] = [
    { t: 'Month-end peak overloads the system', s: 'Every month end, process starts jump 20× and the API slows for everyone.', h: ['Estimate the peak from last month\'s metrics.', 'Accept the start request quickly and queue the work.', 'Scale workers on queue depth, not CPU.', 'Load-test the peak before the next month end.'] }
  ];
  S.architecture = [
    { t: 'One slow service takes everything down', s: 'A third-party scoring API slows to 30 s; every request waiting on it piles up and the API runs out of connections.', h: ['Add a short timeout to the call.', 'Add a circuit breaker so failures fail fast for a while.', 'Make scoring asynchronous where possible.'] }
  ];
  S.performance = [
    { t: 'Fast in testing, slow for one big customer', s: 'p50 is fine, but p99 is 9 seconds, all from one tenant with huge data.', h: ['Filter traces by tenant to find the slow spans.', 'The query loads all history; add paging and an index.', 'Add a per-tenant rate limit for heavy exports.'] }
  ];
  S.iac = [
    { t: 'Terraform plan wants to destroy the database', s: 'A rename in a .tf file makes the plan show "destroy and recreate" for the production database.', h: ['Stop: never apply.', 'Use a state move (<code>terraform state mv</code> or a moved block) so Terraform knows it is the same resource.', 'Re-run plan until it shows no destroy.'] }
  ];
  S['k8s-advanced'] = [
    { t: 'Node upgrade takes the whole service down', s: 'During a cluster upgrade, all pods of a service are evicted at once.', h: ['Add a PodDisruptionBudget with minAvailable: 1.', 'Run at least two replicas.', 'Retry the upgrade; drains now wait for healthy pods.'] }
  ];
  S.sre = [
    { t: 'Error budget spent mid-month', s: 'Two incidents used the month\'s budget by day 12.', h: ['Freeze risky releases as agreed.', 'Spend the time on the top causes from the postmortems.', 'Resume normal pace when the budget recovers.'] }
  ];
  S.devsecops = [
    { t: 'Critical vulnerability in a popular package', s: 'A widely used library publishes a critical security fix.', h: ['Check if you use it and in which versions (lockfile, SBOM).', 'Upgrade, run tests, release.', 'Check logs for signs of exploitation.'] }
  ];
  S.lead = [
    { t: 'Two teams build the same thing', s: 'Two teams each build their own notification system.', h: ['Bring both into one design review.', 'Pick one owner and one shared design.', 'Write the decision down where everyone can find it.'] }
  ];
})();

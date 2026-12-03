(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ DESIGN PATTERNS ================================ */
D.patterns = (D.patterns || []).concat([
{ after: 'gof', id: 'more-patterns', t: 'More Patterns: Strategy, Observer, Decorator, Adapter, Factory, Command',
  b: `<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Where you see it</th></tr>
<tr><td>Strategy</td><td>Swap an algorithm behind one interface</td><td>Node executors per node type; payment providers</td></tr>
<tr><td>Observer</td><td>Subscribers react to changes</td><td>RxJS, signals, DOM events, message consumers</td></tr>
<tr><td>Decorator</td><td>Wrap an object to add behaviour</td><td>Caching or retry wrappers; TS/Nest decorators are related</td></tr>
<tr><td>Adapter</td><td>Make one interface look like another</td><td>Wrapping a third-party SDK behind your own interface</td></tr>
<tr><td>Factory</td><td>Central place that creates the right object</td><td>Creating a storage client per provider</td></tr>
<tr><td>Command</td><td>A request as an object (queue, undo, log)</td><td>Queue messages, editor undo stacks</td></tr>
<tr><td>Chain of responsibility</td><td>Pass a request along handlers</td><td>Middleware, interceptors, pipes</td></tr>
<tr><td>State machine</td><td>Allowed transitions between states</td><td>Task status, process instance lifecycle</td></tr></table></div>`,
  ex: { l: 'js', c: `
// Strategy + Factory: one executor per node type
const executors = {
  email: async (n) => "sent email to " + n.to,
  http:  async (n) => "called " + n.url,
  wait:  async (n) => "waiting " + n.minutes + " min",
};
async function execute(node) {
  const run = executors[node.type];
  if (!run) throw new Error("No executor for " + node.type);
  return run(node);
}
(async () => {
  for (const n of [{ type: "email", to: "a@x.com" }, { type: "wait", minutes: 5 }, { type: "sms" }])
    console.log(await execute(n).catch(e => e.message));
})();` }, run: true },
{ id: 'state-machines', t: 'Try It: A State Machine',
  b: `<p>Writing allowed transitions down explicitly stops impossible states ("completed" then "assigned" again) and makes rules testable.</p>`,
  ex: { l: 'js', c: `
const transitions = {
  open:      ["assigned", "cancelled"],
  assigned:  ["completed", "open", "cancelled"],
  completed: [],
  cancelled: [],
};
function move(task, to) {
  if (!transitions[task.status].includes(to)) throw new Error(task.status + " -> " + to + " not allowed");
  return { ...task, status: to };
}
let t = { id: 1, status: "open" };
t = move(t, "assigned"); t = move(t, "completed");
console.log(t);
try { move(t, "assigned"); } catch (e) { console.log(e.message); }` }, run: true },
{ after: 'layers', id: 'ddd', t: 'Domain-Driven Design Essentials',
  b: `<ul><li><b>Ubiquitous language</b>: code uses the same words as the business ("claim", "case", "assignment").</li><li><b>Entities</b> have identity; <b>value objects</b> are defined by their values (Money, DateRange), immutable.</li><li><b>Aggregates</b>: a cluster changed together through one root that protects its rules; reference other aggregates by id.</li><li><b>Domain events</b> record something that happened ("TaskCompleted").</li><li><b>Bounded contexts</b>: each area has its own model; translate at the edges.</li></ul>` },
{ after: 'smells', id: 'anti-patterns', t: 'Anti-Patterns and Over-Engineering',
  b: `<ul><li><b>God object</b>: one class that knows everything.</li><li><b>Anaemic domain</b>: data objects with all logic scattered in services (sometimes fine for CRUD).</li><li><b>Premature abstraction</b>: interfaces and factories for things with one implementation. Rule of three: abstract on the third copy.</li><li><b>Distributed monolith</b>: microservices that must deploy together.</li><li><b>Golden hammer</b>: using one tool for everything.</li><li>Patterns are vocabulary, not goals: use them when they remove real pain.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Design Principles & Patterns Concept Checklist',
  b: checklist('patterns', [
    ['Basics', [['DRY, KISS, YAGNI, composition', 'principles', 'Principles'], ['SOLID', 'solid', 'SOLID'], ['Common patterns', 'gof', 'Daily Patterns']]],
    ['Intermediate', [['Strategy, observer, decorator, adapter, factory, command', 'more-patterns', 'More Patterns'], ['State machines', 'state-machines', 'State Machines'], ['Clean layers', 'layers', 'Layers']]],
    ['Advanced', [['Domain-driven design', 'ddd', 'DDD'], ['Code smells and refactoring', 'smells', 'Smells'], ['Anti-patterns and over-engineering', 'anti-patterns', 'Anti-Patterns']]]
  ]) }
]);

/* ================================ SYSTEM DESIGN ================================ */
D['system-design'] = (D['system-design'] || []).concat([
{ after: 'estimates', id: 'estimate-try', t: 'Try It: Estimate Load and Storage',
  b: `<p>Turn business numbers into requests per second and storage. Peak is usually 2–5× the average.</p>`,
  ex: { l: 'js', c: `
const users = 200_000, actionsPerUserPerDay = 40, peakFactor = 4;
const bytesPerAction = 2_000, retentionDays = 365;
const perDay = users * actionsPerUserPerDay;
const avgRps = perDay / 86_400;
console.log("requests/day", perDay.toLocaleString());
console.log("average rps", avgRps.toFixed(0), " peak rps", (avgRps * peakFactor).toFixed(0));
const gbPerYear = perDay * bytesPerAction * retentionDays / 1e9;
console.log("storage per year (GB)", gbPerYear.toFixed(0), " with 3 replicas", (gbPerYear * 3).toFixed(0));` }, run: true },
{ after: 'scaling', id: 'consistent-hashing', t: 'Partitioning and Consistent Hashing',
  b: `<p>To spread keys over servers, <code>hash(key) % N</code> moves almost every key when N changes. <b>Consistent hashing</b> places servers on a ring; each key goes to the next server clockwise, so adding a server moves only a small share of keys. Used by caches, Cassandra, DynamoDB and load balancers.</p>`,
  ex: { l: 'js', c: `
function h(s) {
  let x = 2166136261;
  for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); }
  x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;   // mix the bits
  return x >>> 0;
}
function ring(nodes, vnodes = 100) {
  const pts = [];
  for (const n of nodes) for (let i = 0; i < vnodes; i++) pts.push([h(n + "#" + i), n]);
  return pts.sort((a, b) => a[0] - b[0]);
}
function owner(r, key) { const k = h(key); return (r.find(p => p[0] >= k) || r[0])[1]; }
const keys = Array.from({ length: 10000 }, (_, i) => "tenant-" + i);
const r3 = ring(["A", "B", "C"]), r4 = ring(["A", "B", "C", "D"]);
const movedRing = keys.filter(k => owner(r3, k) !== owner(r4, k)).length;
const movedMod = keys.filter(k => h(k) % 3 !== h(k) % 4).length;
console.log("moved with consistent hashing:", (movedRing / 100).toFixed(1) + "%");
console.log("moved with hash % N:", (movedMod / 100).toFixed(1) + "%");
console.log("ideal: 1/4 of keys move to the new server = 25%");` }, run: true },
{ after: 'data-scaling', id: 'building-blocks', t: 'Building Blocks Cheat Sheet',
  b: `<div class="tw"><table><tr><th>Need</th><th>Building block</th></tr>
<tr><td>Spread traffic</td><td>Load balancer, CDN, DNS</td></tr>
<tr><td>Fast reads</td><td>Cache (Redis), read replicas, CDN</td></tr>
<tr><td>Decouple and absorb spikes</td><td>Queue (RabbitMQ), log (Kafka)</td></tr>
<tr><td>Find text</td><td>Search engine</td></tr>
<tr><td>Large files</td><td>Object storage + signed URLs</td></tr>
<tr><td>Unique ids at scale</td><td>UUIDv7 / ULID / Snowflake ids (time-ordered)</td></tr>
<tr><td>Scheduled work</td><td>Timers in a sorted set or DB with leases</td></tr>
<tr><td>Live updates</td><td>SSE/WebSockets + pub/sub fan-out</td></tr>
<tr><td>Limit abuse</td><td>Rate limiter at the gateway</td></tr></table></div>` },
{ after: 'cap', id: 'consistency-models', t: 'Consistency Models and Idempotency at Scale',
  b: `<ul><li><b>Strong</b>: every read sees the latest write. <b>Eventual</b>: replicas catch up later. <b>Read-your-writes</b>: you always see your own changes (route a user's reads to the primary right after they write).</li><li><b>PACELC</b>: even without failures, you trade latency for consistency.</li><li>At-least-once delivery everywhere means every write path needs idempotency keys or unique constraints.</li><li>Clocks drift: order events with sequence numbers or versions, not wall-clock time alone.</li></ul>` },
{ after: 'walkthrough', id: 'walkthrough-2', t: 'Walkthrough: Design a Notification System',
  b: `<ol class="flow"><li><span><b>Requirements</b>: in-app, email and push; user preferences; 5M notifications/day; no duplicates; delivery within 1 minute.</span></li><li><span><b>API</b>: services publish <code>NotificationRequested</code> events with an idempotency key.</span></li><li><span><b>Pipeline</b>: queue → preference/router service → per-channel queues → channel workers (email provider, push, in-app store).</span></li><li><span><b>Data</b>: notifications table (per user, partitioned by month), preferences table, delivery log.</span></li><li><span><b>Real-time</b>: in-app notifications pushed via SSE through a pub/sub fan-out.</span></li><li><span><b>Reliability</b>: retries with backoff per channel, dead-letter queues, provider failover, rate limits per user.</span></li><li><span><b>Scale</b>: workers scale on queue depth; digests batch low-priority notifications.</span></li></ol>` },
{ after: '$end', id: 'checklist', t: 'System Design Concept Checklist',
  b: checklist('system-design', [
    ['Basics', [['Approach', 'approach', 'Approach'], ['Back-of-envelope estimates', 'estimates', 'Estimates'], ['Estimating calculator', 'estimate-try', 'Try It'], ['Scaling up and out', 'scaling', 'Scaling']]],
    ['Intermediate', [['Partitioning and consistent hashing', 'consistent-hashing', 'Consistent Hashing'], ['Scaling the database', 'data-scaling', 'Data Scaling'], ['Building blocks', 'building-blocks', 'Building Blocks'], ['CAP', 'cap', 'CAP'], ['Consistency models, PACELC, clocks', 'consistency-models', 'Consistency']]],
    ['Advanced', [['Design a workflow engine', 'walkthrough', 'Workflow Engine'], ['Design a notification system', 'walkthrough-2', 'Notifications']]]
  ]) }
]);

/* ================================ ARCHITECTURE ================================ */
D.architecture = (D.architecture || []).concat([
{ after: 'communication', id: 'resilience-patterns', t: 'Resilience Patterns: Timeouts, Retries, Circuit Breakers',
  b: `<ul><li><b>Timeouts</b> on every remote call.</li><li><b>Retries</b> with backoff and jitter, only for idempotent operations, with a retry budget.</li><li><b>Circuit breaker</b>: after many failures, stop calling for a while (open), then test with a few calls (half-open).</li><li><b>Bulkheads</b>: separate pools so one slow dependency can't use every connection.</li><li><b>Fallbacks</b>: cached data or a reduced feature instead of an error.</li></ul>`,
  ex: { l: 'js', c: `
function breaker(fn, { failures = 3, coolMs = 1000 } = {}) {
  let fails = 0, openedAt = 0;
  return async (...args) => {
    if (fails >= failures && Date.now() - openedAt < coolMs) throw new Error("circuit open: fail fast");
    try { const r = await fn(...args); fails = 0; return r; }
    catch (e) { if (++fails >= failures) openedAt = Date.now(); throw e; }
  };
}
const flaky = breaker(async () => { throw new Error("503 from partner"); });
(async () => { for (let i = 1; i <= 5; i++) console.log(i, await flaky().catch(e => e.message)); })();` }, run: true },
{ after: 'sagas', id: 'saga-try', t: 'Try It: A Saga with Compensation',
  b: `<p>Each step has an "undo". If a later step fails, run the undos for completed steps in reverse order.</p>`,
  ex: { l: 'js', c: `
async function runSaga(steps) {
  const done = [];
  try {
    for (const s of steps) { await s.do(); done.push(s); console.log("done:", s.name); }
  } catch (e) {
    console.log("failed:", e.message, "-> compensating");
    for (const s of done.reverse()) { await s.undo(); console.log("undone:", s.name); }
  }
}
runSaga([
  { name: "reserve stock", do: async () => {}, undo: async () => {} },
  { name: "charge card", do: async () => {}, undo: async () => {} },
  { name: "book courier", do: async () => { throw new Error("no courier available"); }, undo: async () => {} },
]);` }, run: true },
{ after: 'cqrs', id: 'evolution', t: 'Evolving Architecture: Strangler Fig, ADRs, Fitness Functions',
  b: `<ul><li><b>Strangler fig</b>: route one feature at a time from the old system to the new, until the old one can be removed.</li><li><b>Architecture Decision Records</b> (ADRs): short documents recording a decision, its context and alternatives.</li><li><b>Fitness functions</b>: automated checks that keep the architecture healthy (dependency rules, bundle size, latency budgets).</li><li><b>Conway's law</b>: systems mirror team structure, so design teams and boundaries together.</li><li>Platform teams provide paved roads (templates, shared libraries) so product teams move faster.</li></ul>` },
{ id: 'event-driven-deep', t: 'Event-Driven Architecture in Depth',
  b: `<ul><li><b>Event notification</b> (thin: "task 7 changed", consumers fetch details) vs <b>event-carried state</b> (fat: includes the data, fewer calls, bigger contracts).</li><li><b>Choreography</b> (services react to each other's events) vs <b>orchestration</b> (one coordinator directs steps): choreography is looser, orchestration easier to follow.</li><li>Ordering per entity (partition by key), deduplication, and replay for rebuilding read models.</li><li>Keep a catalogue of events and owners.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Distributed Architecture Concept Checklist',
  b: checklist('architecture', [
    ['Basics', [['Monolith, modular monolith, microservices', 'styles', 'Styles'], ['Finding boundaries', 'boundaries', 'Boundaries'], ['Sync vs async', 'communication', 'Communication']]],
    ['Intermediate', [['Timeouts, retries, circuit breakers, bulkheads', 'resilience-patterns', 'Resilience'], ['Sagas', 'sagas', 'Sagas'], ['Saga with compensation', 'saga-try', 'Try a Saga'], ['Outbox and inbox', 'outbox', 'Outbox']]],
    ['Advanced', [['CQRS and event sourcing', 'cqrs', 'CQRS'], ['Strangler fig, ADRs, fitness functions', 'evolution', 'Evolution'], ['Event-driven architecture in depth', 'event-driven-deep', 'Event-Driven']]]
  ]) }
]);

/* ================================ PERFORMANCE ================================ */
D.performance = (D.performance || []).concat([
{ after: 'measure', id: 'percentile-try', t: 'Try It: Why Averages Lie',
  b: `<p>Most requests are fast, a few are very slow. The average hides them; p95/p99 show them. Users who make many requests per page almost always hit the slow tail.</p>`,
  ex: { l: 'js', c: `
const ms = [];
for (let i = 0; i < 1000; i++) ms.push(i % 50 === 0 ? 2000 + i : 40 + (i % 30));
const sorted = [...ms].sort((a, b) => a - b);
const p = q => sorted[Math.ceil(q / 100 * sorted.length) - 1];
const avg = ms.reduce((a, b) => a + b, 0) / ms.length;
console.log("average", avg.toFixed(0), "ms");
console.log("p50", p(50), " p95", p(95), " p99", p(99), " max", sorted.at(-1));
console.log("chance a page with 20 calls hits a >p98 request:", (100 * (1 - 0.98 ** 20)).toFixed(0) + "%");` }, run: true },
{ after: 'profiling', id: 'node-perf', t: 'Node.js Performance Specifics',
  b: `<ul><li>Never block the event loop: big JSON parsing, sync crypto, huge loops. Measure event-loop lag (<code>perf_hooks.monitorEventLoopDelay</code>).</li><li>Move CPU work to worker threads or another service.</li><li>Reuse HTTP connections (keep-alive agents) and database pools; size pools for your concurrency.</li><li>Stream large responses instead of building them in memory.</li><li>Watch memory: heap snapshots, <code>--max-old-space-size</code> matching container limits.</li></ul>` },
{ after: 'caching', id: 'db-perf', t: 'Database Performance Checklist',
  b: `<ol class="flow"><li><span>Find the slowest queries by total time (<code>pg_stat_statements</code>).</span></li><li><span><code>EXPLAIN (ANALYZE, BUFFERS)</code>: look for sequential scans on big tables and bad row estimates.</span></li><li><span>Add the right index (matching filters and sort order); remove unused ones.</span></li><li><span>Fix N+1 queries; select only needed columns; paginate with keysets.</span></li><li><span>Check connection pool waits and lock waits.</span></li><li><span>Only then consider caching, read replicas or partitioning.</span></li></ol>` },
{ after: 'protect', id: 'autoscaling', t: 'Autoscaling and Capacity Under Load',
  b: `<ul><li>Scale on the signal that matches the bottleneck: CPU for compute, queue depth or lag for workers (KEDA), requests in flight for APIs.</li><li>Scaling takes time (new pods, cold caches): keep headroom and scale up fast, down slowly.</li><li>Scaling apps can overload the database: cap pool sizes × replicas below its connection limit (or use PgBouncer).</li><li>Load shedding: reject low-priority work early when overloaded, rather than slowing everyone.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Performance & Scalability Concept Checklist',
  b: checklist('performance', [
    ['Basics', [['Measure first: percentiles', 'measure', 'Percentiles'], ['Why averages lie', 'percentile-try', 'Try It'], ['Profiling', 'profiling', 'Profiling'], ['Node.js specifics', 'node-perf', 'Node.js']]],
    ['Intermediate', [['Load testing', 'load', 'Load Testing'], ['Caching strategies', 'caching', 'Caching'], ['Database performance', 'db-perf', 'Database']]],
    ['Advanced', [['Rate limits, backpressure, bulkheads', 'protect', 'Protection'], ['Autoscaling and load shedding', 'autoscaling', 'Autoscaling']]]
  ]) }
]);

/* ================================ IAC ================================ */
D.iac = (D.iac || []).concat([
{ after: 'modules', id: 'tf-advanced', t: 'count, for_each, Dynamic Blocks and Lifecycle',
  b: `<ul><li><code>for_each</code> over a map creates one resource per key (stable addresses); prefer it to <code>count</code> for named things.</li><li><code>dynamic</code> blocks generate repeated nested blocks.</li><li><code>lifecycle</code>: <code>prevent_destroy</code> for databases, <code>create_before_destroy</code>, <code>ignore_changes</code> for fields changed elsewhere.</li><li><code>moved</code> blocks rename resources without destroying them; <code>import</code> blocks adopt existing resources.</li><li><code>validation</code> rules on variables catch bad input early.</li></ul>`,
  ex: { l: 'hcl', c: `
variable "queues" {
  type = map(object({ max_size_mb = number }))
  default = {
    orders   = { max_size_mb = 1024 }
    payments = { max_size_mb = 2048 }
  }
}

variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "qa", "prod"], var.env)
    error_message = "env must be dev, qa or prod."
  }
}

resource "terraform_data" "queue" {
  for_each = var.queues
  input    = { name = "\${var.env}-\${each.key}", size = each.value.max_size_mb }
  lifecycle { prevent_destroy = false }
}

moved {
  from = terraform_data.old_queue
  to   = terraform_data.queue["orders"]
}

output "queue_names" { value = [for q in terraform_data.queue : q.input.name] }` } },
{ after: 'tf-ci', id: 'tf-testing', t: 'Testing and Policy for IaC',
  b: `<ul><li><code>terraform fmt -check</code> and <code>terraform validate</code> on every PR.</li><li>Linters and security scanners: tflint, Checkov, Trivy config.</li><li><code>terraform test</code> runs assertions against plans or real throwaway infrastructure.</li><li>Policy as code (OPA/Conftest, Sentinel) blocks plans that break rules (public storage, missing tags).</li></ul>` },
{ id: 'iac-alternatives', t: 'Pulumi, OpenTofu, Crossplane and CDK',
  b: `<ul><li><b>OpenTofu</b>: open-source fork of Terraform, same language.</li><li><b>Pulumi</b> and <b>CDKTF/AWS CDK</b>: infrastructure in TypeScript/Python with loops and types.</li><li><b>Crossplane</b>: cloud resources as Kubernetes custom resources, reconciled continuously.</li><li><b>Bicep</b>/<b>CloudFormation</b>: single-cloud native options.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Infrastructure as Code Concept Checklist',
  b: checklist('iac', [
    ['Basics', [['Why IaC', 'why', 'Why'], ['Terraform basics', 'terraform', 'Terraform'], ['Plan, apply, state', 'workflow', 'Workflow'], ['Variables, outputs, locals', 'variables', 'Variables']]],
    ['Intermediate', [['Modules', 'modules', 'Modules'], ['for_each, dynamic, lifecycle, moved, import', 'tf-advanced', 'Advanced Terraform'], ['Remote state, locking, drift', 'state-deep', 'State']]],
    ['Advanced', [['Terraform in CI/CD', 'tf-ci', 'CI/CD'], ['Testing and policy', 'tf-testing', 'Testing & Policy'], ['GitOps', 'gitops', 'GitOps'], ['Pulumi, OpenTofu, Crossplane', 'iac-alternatives', 'Alternatives']]]
  ]) }
]);

/* ================================ ADVANCED K8S ================================ */
D['k8s-advanced'] = (D['k8s-advanced'] || []).concat([
{ after: 'netpol', id: 'scheduling', t: 'Scheduling: Affinity, Taints, Topology Spread, Priority',
  b: `<ul><li><b>nodeSelector</b>/<b>node affinity</b>: run on certain nodes (GPU, spot).</li><li><b>Taints and tolerations</b>: keep pods off nodes unless they tolerate the taint.</li><li><b>Pod anti-affinity</b> and <b>topology spread constraints</b>: spread replicas across nodes and zones.</li><li><b>PriorityClasses</b>: important pods can evict less important ones when space runs out.</li></ul>`,
  ex: { l: 'yaml', c: `
spec:
  topologySpreadConstraints:
    - maxSkew: 1
      topologyKey: topology.kubernetes.io/zone
      whenUnsatisfiable: ScheduleAnyway
      labelSelector: { matchLabels: { app: tasks-api } }
  tolerations:
    - { key: "kubernetes.azure.com/scalesetpriority", operator: "Equal", value: "spot", effect: "NoSchedule" }
  priorityClassName: business-critical` } },
{ after: 'pdb', id: 'autoscaling-k8s', t: 'HPA, VPA, KEDA and Cluster Autoscaling',
  b: `<ul><li><b>HPA</b> adds pods based on CPU, memory or custom metrics; needs resource requests.</li><li><b>VPA</b> recommends or sets requests (don't use with HPA on the same metric).</li><li><b>KEDA</b> scales on events: queue length, Kafka lag, cron, down to zero.</li><li><b>Cluster autoscaler</b>/Karpenter adds nodes when pods can't be scheduled.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata: { name: process-worker }
spec:
  scaleTargetRef: { name: process-worker }
  minReplicaCount: 1
  maxReplicaCount: 20
  triggers:
    - type: rabbitmq
      metadata: { queueName: process.execute, mode: QueueLength, value: "50" }
      authenticationRef: { name: rabbitmq-auth }` } },
{ after: 'operators', id: 'admission', t: 'Admission Control and Pod Security',
  b: `<ul><li><b>Admission controllers</b> check or modify objects before they're stored.</li><li><b>Pod Security Admission</b> enforces baseline/restricted levels per namespace (no privileged pods, non-root).</li><li>Policy engines (Kyverno, Gatekeeper/OPA) enforce your own rules: images only from your registry, resources required, no <code>latest</code> tags.</li><li>Mutating webhooks inject sidecars or defaults.</li></ul>` },
{ id: 'k8s-troubleshoot', t: 'Advanced Troubleshooting',
  b: `<div class="tw"><table><tr><th>Symptom</th><th>Look at</th></tr>
<tr><td>Pending</td><td><code>kubectl describe pod</code> events: insufficient CPU/memory, taints, PVC not bound</td></tr>
<tr><td>CrashLoopBackOff</td><td><code>kubectl logs --previous</code>, exit code, probes, missing config</td></tr>
<tr><td>OOMKilled</td><td>Memory limit vs real usage; heap settings</td></tr>
<tr><td>Can't reach service</td><td>Endpoints empty (label mismatch), NetworkPolicy, DNS</td></tr>
<tr><td>Node NotReady</td><td>kubelet, disk pressure, node events</td></tr>
<tr><td>Need a shell in a distroless pod</td><td><code>kubectl debug -it pod --image=busybox --target=app</code></td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'Advanced Kubernetes Concept Checklist',
  b: checklist('k8s-advanced', [
    ['Security', [['RBAC and service accounts', 'rbac', 'RBAC'], ['Network policies, quotas, limits', 'netpol', 'Policies'], ['Admission control and pod security', 'admission', 'Admission']]],
    ['Scheduling and scaling', [['Affinity, taints, spread, priority', 'scheduling', 'Scheduling'], ['PDBs and rollout safety', 'pdb', 'PDBs'], ['HPA, VPA, KEDA, cluster autoscaler', 'autoscaling-k8s', 'Autoscaling']]],
    ['Workloads and operations', [['StatefulSets, Jobs, CronJobs', 'workloads', 'Workloads'], ['Operators and CRDs', 'operators', 'Operators'], ['Advanced troubleshooting', 'k8s-troubleshoot', 'Troubleshooting']]]
  ]) + '<p>For the fundamentals (pods, deployments, services, probes) see the ' + L('k8s-advanced-overview', 'overview') + ' and the Kubernetes topic.</p>' }
]);

/* ================================ SRE ================================ */
D.sre = (D.sre || []).concat([
{ after: 'budgets', id: 'error-budget-try', t: 'Try It: Error Budget Math',
  b: `<p>An SLO of 99.9% over 30 days allows 0.1% failure: about 43 minutes of full downtime, or the same share of failed requests.</p>`,
  ex: { l: 'js', c: `
for (const slo of [99, 99.5, 99.9, 99.95, 99.99]) {
  const minutes = 30 * 24 * 60 * (1 - slo / 100);
  console.log(String(slo).padEnd(6), "% ->", minutes.toFixed(1).padStart(7), "minutes of downtime per 30 days");
}
const requests = 50_000_000, failed = 32_000;
const budget = requests * 0.001;
console.log("budget used:", (100 * failed / budget).toFixed(0) + "% of a 99.9% SLO");` }, run: true },
{ after: 'capacity', id: 'oncall', t: 'Sustainable On-Call',
  b: `<ul><li>Every page must be urgent, actionable and real; tune or delete the rest.</li><li>Runbook link in every alert.</li><li>Rotations of at least 5–6 people; handoffs with open issues; time off after heavy nights.</li><li>Track pages per shift and out-of-hours load; fix the top noisy alerts each sprint.</li></ul>` },
{ after: 'chaos', id: 'game-days', t: 'Game Days and Disaster Recovery Drills',
  b: `<ol class="flow"><li><span>Pick a scenario: database failover, a zone outage, a lost secret, a bad deploy.</span></li><li><span>Agree on the blast radius, abort conditions and observers.</span></li><li><span>Run it, following the real runbooks.</span></li><li><span>Measure time to detect and recover against RTO/RPO.</span></li><li><span>Fix gaps in alerts, runbooks and automation.</span></li></ol>` },
{ after: 'postmortem', id: 'reliability-review', t: 'Production Readiness Reviews',
  b: `<p>Before a new service goes live, check: SLOs and dashboards, alerts with runbooks, probes and resource limits, autoscaling, backups and restore tested, dependencies and timeouts, security review, rollback plan, on-call ownership, load-tested to expected peak.</p>` },
{ after: '$end', id: 'checklist', t: 'SRE Concept Checklist',
  b: checklist('sre', [
    ['Basics', [['SLOs and error budgets', 'budgets', 'Error Budgets'], ['Error budget math', 'error-budget-try', 'Try It'], ['Toil and automation', 'toil', 'Toil']]],
    ['Intermediate', [['Capacity planning', 'capacity', 'Capacity'], ['Sustainable on-call', 'oncall', 'On-Call'], ['Chaos engineering', 'chaos', 'Chaos']]],
    ['Advanced', [['Game days and DR drills', 'game-days', 'Game Days'], ['Blameless postmortems', 'postmortem', 'Postmortems'], ['Production readiness reviews', 'reliability-review', 'Readiness']]]
  ]) }
]);

/* ================================ DEVSECOPS ================================ */
D.devsecops = (D.devsecops || []).concat([
{ after: 'scanning', id: 'secrets-scanning', t: 'Secret Scanning and Leak Response',
  b: `<ul><li>Scan commits before push (gitleaks pre-commit hook) and in CI; enable the Git host's secret scanning.</li><li>If a secret leaks: <b>rotate it first</b>, then remove it from history; assume it was copied.</li><li>Prefer short-lived credentials (OIDC from CI, managed identities) so leaks expire.</li></ul>`,
  ex: { l: 'bash', c: `
gitleaks git . --redact          # scan this repo's history
gitleaks dir . --redact          # scan files on disk` } },
{ after: 'supply-chain', id: 'sbom-signing', t: 'SBOMs, Signing and Provenance',
  b: `<ul><li>An <b>SBOM</b> lists every component in an image (Syft, Trivy): answer "are we affected?" in minutes when a new CVE appears.</li><li><b>Sign images</b> (cosign/Sigstore) and verify signatures at deploy (admission policy).</li><li><b>Provenance</b> (SLSA) records how and where an artifact was built.</li><li>Pin base images by digest; rebuild regularly to pick up fixes.</li></ul>`,
  ex: { l: 'bash', c: `
syft myregistry.azurecr.io/tasks-api:1.4.0 -o spdx-json > sbom.json
trivy image --severity HIGH,CRITICAL --ignore-unfixed myregistry.azurecr.io/tasks-api:1.4.0
cosign sign --yes myregistry.azurecr.io/tasks-api@sha256:...
cosign verify --certificate-identity-regexp '.*' --certificate-oidc-issuer-regexp '.*' myregistry.azurecr.io/tasks-api@sha256:...` } },
{ id: 'runtime-security', t: 'Runtime Security and Hardening',
  b: `<ul><li>Run containers as non-root with read-only root filesystems and dropped capabilities.</li><li>Distroless or minimal images reduce what an attacker can use.</li><li>Runtime detection (Falco, Defender for Containers) alerts on shells in containers, unexpected network calls.</li><li>Network policies limit lateral movement; secrets mounted only where needed.</li></ul>` },
{ after: 'audit', id: 'vuln-mgmt', t: 'Vulnerability Management Process',
  b: `<ul><li>Triage by real risk: is the vulnerable code reachable? Is it exposed? Is there a known exploit (EPSS, CISA KEV list)?</li><li>Fix-time targets by severity (e.g. critical in 7 days).</li><li>Track exceptions with expiry dates; automate dependency updates (Renovate/Dependabot).</li><li>Penetration tests and bug bounties find what scanners miss.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'DevSecOps Concept Checklist',
  b: checklist('devsecops', [
    ['Basics', [['Shift left', 'shift-left', 'Shift Left'], ['Threat modelling', 'threat', 'STRIDE'], ['Automated scanning', 'scanning', 'Scanning'], ['Secret scanning and leaks', 'secrets-scanning', 'Secrets']]],
    ['Intermediate', [['Supply chain security', 'supply-chain', 'Supply Chain'], ['SBOMs, signing, provenance', 'sbom-signing', 'SBOM & Signing'], ['Runtime security', 'runtime-security', 'Runtime']]],
    ['Advanced', [['Audit logs and least privilege', 'audit', 'Audit'], ['Vulnerability management', 'vuln-mgmt', 'Vulnerabilities']]]
  ]) }
]);

/* ================================ TECH LEAD ================================ */
D.lead = (D.lead || []).concat([
{ after: 'reviews', id: 'decisions', t: 'Making and Recording Technical Decisions',
  b: `<ul><li>Separate reversible decisions (decide fast) from hard-to-reverse ones (investigate, consult).</li><li>Write options with trade-offs, recommend one, name who decides and by when.</li><li>Record decisions as ADRs so newcomers know why.</li><li>Disagree and commit: once decided, support it; revisit with new evidence.</li></ul>` },
{ after: 'estimates', id: 'delivery', t: 'Running Delivery: Scope, Risks and Slicing',
  b: `<ul><li>Slice work vertically (thin end-to-end features) so something useful ships early.</li><li>Tackle the riskiest unknowns first (spikes, prototypes).</li><li>Keep a visible risk list and status with dates; raise problems early.</li><li>Cut scope before cutting quality; agree on "done" (tests, docs, monitoring).</li></ul>` },
{ after: 'debt', id: 'quality-systems', t: 'Building Quality into the Team',
  b: `<ul><li>Automate standards: linters, formatting, CI checks, PR templates, review skills.</li><li>Shared ownership: on-call for what you build, postmortems without blame.</li><li>Onboarding guides that get someone running locally on day one.</li><li>Measure flow (DORA: deploy frequency, lead time, change failure rate, time to restore).</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Tech Lead Concept Checklist',
  b: checklist('lead', [
    ['Basics', [['Design documents', 'design-docs', 'Design Docs'], ['Code review that scales', 'reviews', 'Reviews'], ['Decisions and ADRs', 'decisions', 'Decisions']]],
    ['Intermediate', [['Estimating and planning', 'estimates', 'Estimating'], ['Delivery, risks, slicing', 'delivery', 'Delivery'], ['Technical debt', 'debt', 'Debt']]],
    ['Advanced', [['Quality systems and DORA', 'quality-systems', 'Quality'], ['Mentoring and communication', 'mentoring', 'Mentoring']]]
  ]) }
]);

/* ================================ CAREER ================================ */
D.career = (D.career || []).concat([
{ after: 'learning', id: 'portfolio', t: 'Building a Portfolio That Proves Full-Stack Skills',
  b: `<ul><li>One complete project beats ten tutorials: frontend, API, database, queue, tests, Docker, CI, deployed with a URL (the Build It Yourself track).</li><li>A README with an architecture diagram, how to run it, and decisions you made.</li><li>Show production thinking: logs, health checks, migrations, error handling.</li><li>Write short posts about problems you solved at work (without confidential details).</li></ul>` },
{ after: 'interviews', id: 'growth-path', t: 'From Frontend to Full-Stack and DevOps: A Plan',
  b: `<ol class="flow"><li><span><b>Months 1–2</b>: Node, NestJS, SQL/Postgres; fix small backend bugs in your project.</span></li><li><span><b>Months 3–4</b>: RabbitMQ, Redis, testing; own a small backend feature end to end.</span></li><li><span><b>Months 5–6</b>: Docker, Kubernetes, Helm, CI/CD; ship your feature through the pipeline yourself.</span></li><li><span><b>Months 7–9</b>: observability, cloud, security; join on-call shadowing; write a runbook.</span></li><li><span><b>Months 10–12</b>: system design; lead a cross-cutting change with a design doc.</span></li></ol>
<p>Ask for tickets that cross layers, pair with backend and DevOps colleagues, and track what you learn.</p>` },
{ after: '$end', id: 'checklist', t: 'Career & Soft Skills Concept Checklist',
  b: checklist('career', [
    ['Skills', [['Communicating at work', 'communication', 'Communication'], ['Writing for engineers', 'writing', 'Writing'], ['Estimating and delivering', 'estimation', 'Estimating'], ['Learning effectively', 'learning', 'Learning']]],
    ['Growth', [['Portfolio', 'portfolio', 'Portfolio'], ['Interviews and career growth', 'interviews', 'Interviews'], ['Frontend to full-stack plan', 'growth-path', 'Growth Plan']]]
  ]) }
]);

})(window.SCHOOL_DEEP);

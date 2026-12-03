(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ GRAPHQL & gRPC ================================ */
D.graphql = (D.graphql || []).concat([
{ after: 'gql-basics', id: 'gql-schema', t: 'Schema Design: Types, Inputs, Nullability, Pagination',
  b: `<ul><li>Scalars (<code>String</code>, <code>Int</code>, <code>ID</code>, custom <code>DateTime</code>), object types, <b>enums</b>, <b>interfaces</b> and <b>unions</b> (search results of different types).</li><li><code>!</code> means non-null; make fields nullable when they can fail independently.</li><li><b>Input types</b> for mutation arguments; return a payload type (<code>{ task, errors }</code>).</li><li><b>Fragments</b> reuse field selections; <b>variables</b> keep queries static.</li><li>Cursor pagination with the Connection pattern: <code>edges { node cursor } pageInfo { hasNextPage endCursor }</code>.</li><li>Evolve without versions: add fields, mark old ones <code>@deprecated</code>.</li></ul>`,
  ex: { l: 'graphql', c: `
type Task { id: ID! title: String! status: TaskStatus! owner: User }
enum TaskStatus { OPEN DONE }
input CreateTaskInput { title: String! ownerId: ID }
type Query { tasks(first: Int = 20, after: String, status: TaskStatus): TaskConnection! }
type Mutation { createTask(input: CreateTaskInput!): Task! }
type Subscription { taskChanged(projectId: ID!): Task! }

query OpenTasks($after: String) {
  tasks(first: 20, after: $after, status: OPEN) {
    edges { node { ...TaskCard } }
    pageInfo { hasNextPage endCursor }
  }
}
fragment TaskCard on Task { id title owner { name } }` } },
{ after: 'resolvers', id: 'gql-security', t: 'GraphQL Security and Limits',
  b: `<ul><li>Authorise in resolvers or a shared layer, per field when data is sensitive.</li><li>Limit <b>query depth</b> and <b>complexity/cost</b> so one query can't request the whole database.</li><li><b>Persisted queries</b>: clients send a hash of an approved query; unknown queries are rejected in production.</li><li>Disable introspection in production if the API is private.</li><li>Errors return 200 with an <code>errors</code> array: monitor them, don't rely on HTTP status.</li></ul>` },
{ after: 'gql-ops', id: 'gql-client', t: 'Clients, Caching, Subscriptions and Federation',
  b: `<ul><li>Clients (Apollo, urql, Relay) cache results normalised by <code>__typename</code> + <code>id</code>, so an update shows everywhere.</li><li><b>Subscriptions</b> push updates over WebSockets (<code>graphql-ws</code>).</li><li><b>Codegen</b> generates TypeScript types from the schema and queries.</li><li><b>Federation</b> composes one graph from many services' subgraphs behind a router.</li></ul>` },
{ after: 'grpc', id: 'grpc-deep', t: 'gRPC in Depth: Streaming, Deadlines, Errors',
  b: `<ul><li>Four call types: unary, server streaming, client streaming, bidirectional streaming.</li><li>Always set a <b>deadline</b>; it propagates to downstream calls.</li><li>Status codes (<code>NOT_FOUND</code>, <code>UNAVAILABLE</code>, <code>DEADLINE_EXCEEDED</code>) and metadata (like headers).</li><li>Protobuf evolution: never reuse field numbers; add new fields; <code>reserved</code> removed ones.</li><li>Browsers need gRPC-Web or Connect; health checks and reflection for tools like <code>grpcurl</code>.</li></ul>`,
  ex: { l: 'proto', c: `
syntax = "proto3";
service Tasks {
  rpc GetTask (GetTaskRequest) returns (Task);
  rpc WatchTasks (WatchRequest) returns (stream Task);
}
message Task {
  string id = 1;
  string title = 2;
  reserved 3;                 // old field removed: number never reused
  TaskStatus status = 4;
}
enum TaskStatus { TASK_STATUS_UNSPECIFIED = 0; OPEN = 1; DONE = 2; }` } },
{ after: '$end', id: 'checklist', t: 'GraphQL & gRPC Concept Checklist',
  b: checklist('graphql', [
    ['GraphQL basics', [['Schema, queries, mutations', 'gql-basics', 'Basics'], ['Types, inputs, nullability, fragments, pagination', 'gql-schema', 'Schema Design'], ['Resolvers and N+1 (DataLoader)', 'resolvers', 'Resolvers']]],
    ['GraphQL advanced', [['Depth/cost limits, persisted queries, auth', 'gql-security', 'Security'], ['Running in production', 'gql-ops', 'Production'], ['Clients, caching, subscriptions, federation', 'gql-client', 'Clients & Federation']]],
    ['gRPC', [['gRPC and Protocol Buffers', 'grpc', 'gRPC'], ['Streaming, deadlines, errors, evolution', 'grpc-deep', 'gRPC in Depth'], ['When to use gRPC', 'grpc-use', 'When']]]
  ]) }
]);

/* ================================ API GATEWAY ================================ */
D['api-gateway'] = (D['api-gateway'] || []).concat([
{ after: 'what', id: 'gateway-auth', t: 'Authentication at the Edge',
  b: `<ul><li>The gateway validates tokens (signature, expiry, audience) once, then passes trusted identity to services in headers.</li><li>Services must accept those headers <b>only</b> from the gateway (network policy, internal token, or mTLS), or anyone could fake them.</li><li>API keys for partners, with per-key quotas; OAuth for users.</li><li>Strip incoming headers with the same names before adding your own.</li></ul>` },
{ after: 'patterns', id: 'traffic', t: 'Rate Limits, Quotas, Timeouts and Retries',
  b: `<ul><li>Rate limit per client, key, tenant or IP; return 429 with <code>Retry-After</code>.</li><li>Quotas per plan (requests per month).</li><li>Set timeouts per route; a slow backend shouldn't hold gateway connections forever.</li><li>Retry only idempotent requests, with budget limits; circuit-break failing backends.</li><li>Request size limits and payload validation stop abuse early.</li></ul>` },
{ id: 'products', t: 'Gateway Products',
  b: `<div class="tw"><table><tr><th>Product</th><th>Notes</th></tr>
<tr><td>Custom Node/NestJS gateway</td><td>Full control, your own code</td></tr>
<tr><td>Kong, Tyk, KrakenD</td><td>Self-hosted, plugin-based</td></tr>
<tr><td>Envoy / Envoy Gateway, Kubernetes Gateway API</td><td>Cloud-native proxies configured by YAML</td></tr>
<tr><td>Azure API Management, AWS API Gateway, Apigee</td><td>Managed, with developer portals and analytics</td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'API Gateways Concept Checklist',
  b: checklist('api-gateway', [
    ['Basics', [['What a gateway does', 'what', 'What'], ['Authentication at the edge', 'gateway-auth', 'Edge Auth'], ['Gateway vs BFF', 'bff', 'BFF']]],
    ['Advanced', [['Gateway patterns', 'patterns', 'Patterns'], ['Rate limits, quotas, timeouts, retries', 'traffic', 'Traffic'], ['Products', 'products', 'Products']]]
  ]) }
]);

/* ================================ NOSQL ================================ */
D.nosql = (D.nosql || []).concat([
{ after: 'mongo-crud', id: 'mongo-queries', t: 'MongoDB Queries and Updates in Depth',
  b: `<ul><li>Query operators: <code>$eq $ne $gt $in $exists $regex $elemMatch</code>; dot notation into nested fields.</li><li>Projection picks fields; <code>sort</code>, <code>skip</code>, <code>limit</code> page results.</li><li>Update operators: <code>$set $unset $inc $push $addToSet $pull</code>; <code>upsert: true</code> inserts if missing.</li><li>Validate input types: <code>{ "password": { "$ne": null } }</code> sent as JSON is a classic NoSQL injection.</li></ul>`,
  ex: { l: 'js', c: `
db.tasks.find({ tenantId: "org-a", status: { $in: ["open", "blocked"] }, "owner.team": "claims" }, { title: 1, status: 1 })
  .sort({ dueAt: 1 }).limit(20)
db.tasks.updateOne({ _id: id, tenantId: "org-a" }, { $set: { status: "done" }, $inc: { version: 1 }, $push: { history: { at: new Date(), by: userId } } })` } },
{ after: 'mongo-indexes', id: 'aggregation', t: 'Aggregation Pipelines',
  b: `<p>An aggregation pipeline passes documents through stages: <code>$match</code> (filter, early so indexes help), <code>$group</code>, <code>$sort</code>, <code>$project</code>, <code>$lookup</code> (join), <code>$unwind</code> (flatten arrays), <code>$facet</code> (several results at once).</p>`,
  ex: { l: 'js', c: `
db.tasks.aggregate([
  { $match: { tenantId: "org-a", createdAt: { $gte: ISODate("2026-11-01") } } },
  { $group: { _id: "$status", count: { $sum: 1 }, avgHours: { $avg: "$hoursOpen" } } },
  { $sort: { count: -1 } }
])` } },
{ id: 'consistency', t: 'Replication, Sharding and Consistency',
  b: `<ul><li><b>Replica sets</b>: one primary, several secondaries; automatic failover.</li><li><b>Write concern</b> (<code>w: "majority"</code>) and <b>read concern</b>/<b>read preference</b> trade speed for consistency.</li><li><b>Sharding</b> splits a collection across servers by a shard key; choose one that spreads writes and matches common queries (tenant id often).</li><li><b>CAP</b>: during a network partition you choose consistency or availability. Many NoSQL stores offer eventual consistency.</li><li>Change streams let apps react to every change.</li></ul>` },
{ id: 'other-stores', t: 'Key-Value, Wide-Column, Graph and Time-Series Stores',
  b: `<div class="tw"><table><tr><th>Store</th><th>Model</th><th>Good for</th></tr>
<tr><td>DynamoDB</td><td>Key-value / document with partition + sort key</td><td>Huge scale with known access patterns (single-table design)</td></tr>
<tr><td>Cassandra / ScyllaDB</td><td>Wide-column</td><td>Massive write volumes, time-ordered data</td></tr>
<tr><td>Neo4j</td><td>Graph</td><td>Relationships: recommendations, permissions, fraud rings</td></tr>
<tr><td>TimescaleDB, InfluxDB</td><td>Time series</td><td>Metrics and sensor data</td></tr>
<tr><td>Cosmos DB</td><td>Multi-model on Azure</td><td>Global distribution with chosen consistency level</td></tr></table></div>
<p>Model NoSQL data around your queries ("access patterns"), not around entities.</p>` },
{ after: '$end', id: 'checklist', t: 'NoSQL Concept Checklist',
  b: checklist('nosql', [
    ['Basics', [['Kinds of NoSQL', 'kinds', 'Kinds'], ['MongoDB basics', 'mongo-crud', 'Mongo Basics'], ['Query and update operators', 'mongo-queries', 'Queries']]],
    ['Intermediate', [['Modelling documents', 'modelling', 'Modelling'], ['Indexes and transactions', 'mongo-indexes', 'Indexes'], ['Aggregation pipelines', 'aggregation', 'Aggregation']]],
    ['Advanced', [['Replication, sharding, CAP', 'consistency', 'Consistency'], ['Key-value, wide-column, graph, time series', 'other-stores', 'Other Stores'], ['SQL or NoSQL?', 'choose', 'Choosing']]]
  ]) }
]);

/* ================================ STORAGE ================================ */
D.storage = (D.storage || []).concat([
{ after: 'signed-urls', id: 'multipart', t: 'Large Uploads: Multipart and Resumable',
  b: `<ul><li>Split large files into parts (e.g. 8 MB), upload them in parallel, then "complete" the upload (S3 multipart, Azure block blobs).</li><li>Failed parts can be retried alone; uploads can resume after a network drop (tus protocol for resumable uploads).</li><li>Show progress per part; abort and clean up incomplete uploads with lifecycle rules.</li></ul>` },
{ after: 'downloads', id: 'processing', t: 'Processing Files: Scans, Thumbnails, Metadata',
  b: `<ol class="flow"><li><span>Upload lands in a <b>quarantine</b> location.</span></li><li><span>An event (blob created) triggers a worker: check the real file type (magic bytes, not the extension), size limits, virus scan.</span></li><li><span>Generate derivatives: thumbnails, PDF previews, extracted text for search.</span></li><li><span>Move to the clean location and mark the database record "ready".</span></li></ol>` },
{ id: 'storage-tiers', t: 'Storage Tiers, Versioning and Immutability',
  b: `<ul><li>Tiers: hot (frequent), cool, cold, archive (cheap to store, slow and costly to read).</li><li><b>Lifecycle rules</b> move or delete objects by age.</li><li><b>Versioning</b> keeps old copies after overwrite or delete; <b>soft delete</b> allows undo.</li><li><b>Immutable / WORM</b> storage (object lock, legal hold) for records that must not change.</li><li><b>Replication</b> to another region for disaster recovery.</li></ul>` },
{ after: 'safety', id: 'storage-tenancy', t: 'Multi-Tenant File Storage',
  b: `<ul><li>Prefix keys with the tenant (<code>tenants/org-a/…</code>), or use a container per tenant for strong separation.</li><li>Never accept a full storage path from the client; derive it on the server from the authenticated tenant.</li><li>Signed URLs must be scoped to one object, short-lived, and issued only after a permission check.</li><li>Per-tenant usage tracking for quotas and billing.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'File & Object Storage Concept Checklist',
  b: checklist('storage', [
    ['Basics', [['Object storage', 'what', 'Object Storage'], ['Signed URLs and direct uploads', 'signed-urls', 'Signed URLs'], ['Multipart and resumable uploads', 'multipart', 'Large Uploads']]],
    ['Intermediate', [['Downloads and streaming', 'downloads', 'Downloads'], ['Processing, scanning, thumbnails', 'processing', 'Processing'], ['Tiers, versioning, immutability', 'storage-tiers', 'Tiers']]],
    ['Advanced', [['Security and lifecycle', 'safety', 'Security'], ['Multi-tenant storage', 'storage-tenancy', 'Tenancy']]]
  ]) }
]);

/* ================================ MULTI-TENANCY ================================ */
D.multitenancy = (D.multitenancy || []).concat([
{ after: 'models', id: 'tenant-resolution', t: 'Identifying the Tenant',
  b: `<ul><li>From the signed-in user's token or session (most trustworthy).</li><li>From the domain or subdomain (<code>acme.app.com</code>), mapped on the server.</li><li>Never from a free request field the user can change, unless checked against their memberships.</li><li>Users in several tenants: an explicit "current tenant" switch, validated on every request.</li></ul>` },
{ after: 'context', id: 'tenant-everywhere', t: 'Tenancy Beyond the Database',
  b: `<div class="tw"><table><tr><th>Place</th><th>What to do</th></tr>
<tr><td>Caches</td><td>Tenant in every key</td></tr>
<tr><td>Queues</td><td>Tenant in message headers; consumers set context before work</td></tr>
<tr><td>Search</td><td>Tenant filter on every query (or index per tenant)</td></tr>
<tr><td>Files</td><td>Tenant prefix/container from the server</td></tr>
<tr><td>Logs and traces</td><td>Tenant attribute for support and per-tenant debugging</td></tr>
<tr><td>Scheduled jobs</td><td>Loop tenants explicitly; never run "for all" with no context</td></tr></table></div>` },
{ id: 'tenant-testing', t: 'Testing Tenant Isolation',
  b: `<ul><li>For every endpoint: create data as tenant A, request it as tenant B → must be 403/404.</li><li>List endpoints must never include another tenant's rows.</li><li>Automate these as a test suite run on every change; add database row-level security as a safety net.</li><li>Pen-test with real cross-tenant accounts in a shared test environment.</li></ul>` },
{ after: 'noisy', id: 'tenant-lifecycle', t: 'Tenant Lifecycle: Onboarding, Plans, Offboarding',
  b: `<ul><li>Automated onboarding: create tenant, defaults, admin user, sample data.</li><li>Plans and limits (users, storage, API calls) enforced in code.</li><li>Per-tenant configuration and feature flags.</li><li>Moving a big tenant to dedicated resources (hybrid model).</li><li>Offboarding: export their data, then delete everything within the agreed period, including backups as policy allows.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Multi-Tenancy Concept Checklist',
  b: checklist('multitenancy', [
    ['Basics', [['Three ways to separate tenants', 'models', 'Models'], ['Identifying the tenant', 'tenant-resolution', 'Resolution'], ['Carrying tenant context', 'context', 'Context']]],
    ['Intermediate', [['Row-level security', 'rls', 'RLS'], ['Caches, queues, search, files, jobs', 'tenant-everywhere', 'Beyond the DB'], ['Testing isolation', 'tenant-testing', 'Testing']]],
    ['Advanced', [['Noisy neighbours and operations', 'noisy', 'Noisy Neighbours'], ['Onboarding, plans, offboarding', 'tenant-lifecycle', 'Lifecycle']]]
  ]) }
]);

/* ================================ EMAIL & PAYMENTS ================================ */
D['email-payments'] = (D['email-payments'] || []).concat([
{ after: 'email', id: 'deliverability', t: 'Email Deliverability: SPF, DKIM, DMARC',
  b: `<ul><li><b>SPF</b> (DNS TXT record) lists servers allowed to send for your domain.</li><li><b>DKIM</b> signs each email; receivers check the signature with a public key in DNS.</li><li><b>DMARC</b> tells receivers what to do when SPF/DKIM fail and sends you reports.</li><li>Handle <b>bounces</b> and <b>complaints</b> (webhooks): stop sending to bad addresses.</li><li>Separate transactional and marketing mail (different subdomains/streams); include unsubscribe for marketing.</li><li>Test templates in many clients; always include a plain-text version.</li></ul>`,
  ex: { l: 'bash', c: `
dig +short TXT example.com | grep spf
dig +short TXT _dmarc.example.com` } },
{ after: 'notifications', id: 'notification-design', t: 'Notification Preferences, Batching and Templates',
  b: `<ul><li>Let users choose channels per notification type; respect quiet hours and time zones.</li><li>Batch into digests to avoid spamming ("5 tasks assigned to you").</li><li>Templates with variables and translations, versioned.</li><li>De-duplicate by event id; log every send with its status.</li><li>In-app notification centre with read/unread state.</li></ul>` },
{ after: 'payments', id: 'payment-flows', t: 'Payment Flows, Webhooks and Reconciliation',
  b: `<ul><li>Never handle raw card numbers: use the provider's hosted fields/checkout (keeps you out of most PCI scope).</li><li>Flow: create a payment intent on the server → customer confirms (maybe 3-D Secure) → provider sends a <b>webhook</b> → you mark the order paid.</li><li>Verify webhook signatures; handle them idempotently; they can arrive late, twice, or out of order.</li><li>Store money as integer minor units (paise/cents) with a currency.</li><li>Subscriptions, invoices, refunds, disputes, taxes; reconcile your records with the provider's reports daily.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Email, Notifications & Payments Concept Checklist',
  b: checklist('email-payments', [
    ['Email', [['Transactional email', 'email', 'Email'], ['SPF, DKIM, DMARC, bounces', 'deliverability', 'Deliverability']]],
    ['Notifications', [['Channels', 'notifications', 'Channels'], ['Preferences, digests, templates', 'notification-design', 'Design']]],
    ['Payments', [['Payments basics', 'payments', 'Basics'], ['Intents, webhooks, money, reconciliation', 'payment-flows', 'Flows']]]
  ]) }
]);

/* ================================ OTHER LANGUAGES ================================ */
D['other-langs'] = (D['other-langs'] || []).concat([
{ after: 'dotnet', id: 'rust', t: 'Rust',
  b: `<p>Rust gives C-level speed with memory safety checked at compile time (ownership and borrowing, no garbage collector). Used for performance-critical services, CLIs, WebAssembly and tooling (many JS tools: SWC, Turbopack, Biome, Rolldown). Web frameworks: Axum, Actix.</p>`,
  ex: { l: 'rust', c: `
use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct Health { status: &'static str }

#[tokio::main]
async fn main() {
    let app = Router::new().route("/health", get(|| async { Json(Health { status: "ok" }) }));
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}` } },
{ id: 'concurrency-models', t: 'Concurrency Models Compared',
  b: `<div class="tw"><table><tr><th>Language</th><th>Model</th></tr>
<tr><td>Node.js</td><td>One thread + event loop + async I/O; worker threads for CPU work</td></tr>
<tr><td>Python</td><td>asyncio for I/O; processes for CPU (the GIL limits threads, being relaxed in new versions)</td></tr>
<tr><td>Java</td><td>Threads; virtual threads (Java 21) make blocking code scale</td></tr>
<tr><td>Go</td><td>Goroutines and channels, scheduled across cores</td></tr>
<tr><td>C#</td><td>async/await on a thread pool</td></tr>
<tr><td>Rust</td><td>async with Tokio, or threads, with data races prevented at compile time</td></tr></table></div>` },
{ id: 'choosing-lang', t: 'Choosing a Backend Language',
  b: `<ul><li>Team skills and hiring matter more than benchmarks.</li><li>TypeScript/Node: shared language with the frontend, huge ecosystem, great for I/O-heavy APIs.</li><li>Java/C#: large enterprises, mature tooling. Go: simple, fast services and infrastructure tools. Python: data and AI. Rust: maximum performance and safety.</li><li>Polyglot systems work if every service follows the same contracts: HTTP/gRPC APIs, message schemas, OpenTelemetry, health checks, container images.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Other Backend Languages Concept Checklist',
  b: checklist('other-langs', [
    ['Concepts', [['Same concepts everywhere', 'map', 'Concept Map'], ['Concurrency models', 'concurrency-models', 'Concurrency'], ['Choosing a language', 'choosing-lang', 'Choosing']]],
    ['Languages', [['Java and Spring Boot', 'spring', 'Spring'], ['Python and FastAPI', 'python', 'Python'], ['Go', 'go', 'Go'], ['C# and .NET', 'dotnet', '.NET'], ['Rust', 'rust', 'Rust']]]
  ]) }
]);

})(window.SCHOOL_DEEP);

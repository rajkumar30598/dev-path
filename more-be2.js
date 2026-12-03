(function () {
  var OR = window.SCHOOL_OR, S = window.SCHOOL_SCENARIOS, add = window.SCHOOL_ADD_TOPICS;
  function T(after, topic) { add.push({ track: 'be', after: after, topic: topic }); }

  /* =================== GRAPHQL & gRPC =================== */
  T('api', { id: 'graphql', name: 'GraphQL & gRPC', level: 'adv', blurb: 'Schemas, queries, mutations, resolvers, DataLoader; protobuf services and streaming.', lessons: [
  { id: 'gql-basics', t: 'GraphQL: Schema, Queries, Mutations',
    b: `<p>GraphQL exposes one endpoint and a typed <b>schema</b>. Clients ask for exactly the fields they need.</p>`,
    ex: { l: 'graphql', c: `
type Task { id: ID!  title: String!  done: Boolean!  owner: User }
type User { id: ID!  name: String! }
type Query { tasks(projectId: ID!, first: Int = 20): [Task!]! }
type Mutation { completeTask(id: ID!): Task! }

# a client query
query { tasks(projectId: "p-42") { id title owner { name } } }` } },
  { id: 'resolvers', t: 'Resolvers and the N+1 Problem',
    b: `<p>A <b>resolver</b> is a function that returns one field's data. Resolving <code>owner</code> for 100 tasks naively makes 100 database calls. <b>DataLoader</b> batches them into one query per request.</p>`,
    ex: { l: 'ts', c: `
const userLoader = new DataLoader<string, User>(async (ids) => {
  const users = await db.user.findMany({ where: { id: { in: [...ids] } } });
  const byId = new Map(users.map(u => [u.id, u]));
  return ids.map(id => byId.get(id)!);
});

const resolvers = {
  Task: { owner: (task: Task) => userLoader.load(task.ownerId) },
};` } },
  { id: 'gql-ops', t: 'Running GraphQL in Production',
    b: `<ul><li>Limit query <b>depth and cost</b>, or attackers send huge nested queries.</li><li>Check permissions in resolvers or a shared layer, field by field where needed.</li><li>Errors come back in an <code>errors</code> array with HTTP 200; monitor them.</li><li>Caching is harder than REST; use persisted queries and client caches (Apollo, urql).</li><li>Evolve by adding fields and marking old ones <code>@deprecated</code>.</li></ul>` },
  { id: 'grpc', t: 'gRPC and Protocol Buffers',
    b: `<p><b>gRPC</b> defines services in <code>.proto</code> files. Code generators create typed clients and servers in many languages. Messages are compact binary (protobuf) over HTTP/2, with streaming.</p>`,
    ex: { l: 'proto', c: `
syntax = "proto3";
service TaskService {
  rpc GetTask (GetTaskRequest) returns (Task);
  rpc WatchTasks (WatchRequest) returns (stream Task);
}
message GetTaskRequest { string id = 1; }
message Task { string id = 1; string title = 2; bool done = 3; }` } },
  { id: 'grpc-use', t: 'When to Use gRPC',
    b: `<ul><li>Fast, typed service-to-service calls inside a platform, especially across languages.</li><li>Streaming data both ways.</li><li>Not for browsers directly (needs gRPC-Web and a proxy).</li><li>Field numbers are the contract: never reuse or renumber them.</li></ul>` }
  ]});

  /* =================== API GATEWAY =================== */
  T('graphql', { id: 'api-gateway', name: 'API Gateways', level: 'adv', blurb: 'One front door for many services: routing, auth, rate limits, transformations, BFFs.', lessons: [
  { id: 'what', t: 'What an API Gateway Does',
    b: `<ul><li>One public entry point in front of many services.</li><li>Routes by path or host.</li><li>Central concerns: TLS, authentication, rate limits, request size limits, CORS, logging and tracing.</li><li>Examples: Kong, NGINX, Envoy, Azure API Management, AWS API Gateway.</li></ul>` },
  { id: 'bff', t: 'Gateway vs Backend-for-Frontend',
    b: `<ul><li>A <b>gateway</b> is generic infrastructure: routing and policies.</li><li>A <b>BFF</b> is application code shaped for one UI: it combines calls, trims payloads and applies UI-specific logic.</li><li>Many systems have both: gateway at the edge, BFF behind it.</li></ul>` },
  { id: 'patterns', t: 'Gateway Patterns',
    b: `<ul><li><b>Auth offload</b>: validate tokens at the edge, pass identity headers inward (and make sure services can't be reached around the gateway).</li><li><b>Rate limiting</b> per key or tenant.</li><li><b>Canary routing</b>: send a share of traffic to a new version.</li><li><b>Request/response transforms</b> for old clients.</li><li>Keep business logic out of the gateway.</li></ul>` }
  ]});

  /* =================== NOSQL =================== */
  T('typeorm', { id: 'nosql', name: 'NoSQL & MongoDB', level: 'int', blurb: 'Document, key-value, wide-column and graph databases; MongoDB modelling, queries and indexes.', lessons: [
  { id: 'kinds', t: 'Kinds of NoSQL Databases',
    b: `<div class="tw"><table><tr><th>Kind</th><th>Example</th><th>Good for</th></tr>
<tr><td>Document</td><td>MongoDB, Cosmos DB</td><td>Flexible JSON records read as a whole</td></tr>
<tr><td>Key-value</td><td>Redis, DynamoDB</td><td>Very fast lookups by key</td></tr>
<tr><td>Wide-column</td><td>Cassandra</td><td>Huge write volumes, time series</td></tr>
<tr><td>Graph</td><td>Neo4j</td><td>Relationships (who knows whom)</td></tr>
<tr><td>Search</td><td>Elasticsearch, Meilisearch</td><td>Text search</td></tr></table></div>
<p>Relational databases like Postgres remain the safe default; pick NoSQL for a clear access pattern it serves better.</p>` },
  { id: 'mongo-crud', t: 'MongoDB Basics',
    b: `<p>MongoDB stores <b>documents</b> (JSON-like) in <b>collections</b>. No fixed schema, but you should still design one.</p>`,
    ex: { l: 'js', c: `
await db.collection('tasks').insertOne({ tenantId: 'org-a', title: 'Review claim', tags: ['motor'], done: false, createdAt: new Date() });

const open = await db.collection('tasks')
  .find({ tenantId: 'org-a', done: false, tags: 'motor' })
  .sort({ createdAt: -1 }).limit(20).toArray();

await db.collection('tasks').updateOne({ _id: id, tenantId: 'org-a' }, { $set: { done: true } });` } },
  { id: 'modelling', t: 'Modelling Documents',
    b: `<ul><li><b>Embed</b> data that is read together and owned by the parent (a case's comments, if few).</li><li><b>Reference</b> data that is large, shared or grows without limit (users, audit logs).</li><li>Design around your queries: "what does the screen need in one read?".</li><li>Documents have a size limit (16 MB in MongoDB); unbounded arrays are a classic mistake.</li></ul>` },
  { id: 'mongo-indexes', t: 'Indexes, Aggregation and Transactions',
    b: `<ul><li>Index the fields you filter and sort by: <code>createIndex({ tenantId: 1, done: 1, createdAt: -1 })</code>.</li><li>The <b>aggregation pipeline</b> (<code>$match</code>, <code>$group</code>, <code>$lookup</code>, <code>$sort</code>) does reporting.</li><li>Multi-document transactions exist but cost more; design so most writes touch one document.</li><li>Use <code>explain()</code> like EXPLAIN in SQL.</li></ul>` },
  { id: 'choose', t: 'SQL or NoSQL?',
    b: `<ul><li>Choose <b>SQL</b> for relationships, strong consistency, reporting with joins, and when unsure.</li><li>Choose <b>document</b> stores for flexible, self-contained records with simple access patterns.</li><li>Choose <b>key-value</b> for huge scale lookups by key.</li><li>Postgres JSONB gives you document-style flexibility inside a relational database, which is often enough.</li></ul>` }
  ]});

  /* =================== OBJECT STORAGE =================== */
  T('nosql', { id: 'storage', name: 'File & Object Storage', level: 'int', blurb: 'Blob/S3 storage, uploads with signed URLs, streaming, lifecycle rules and security.', lessons: [
  { id: 'what', t: 'Object Storage',
    b: `<p><b>Object storage</b> (Azure Blob Storage, Amazon S3, Google Cloud Storage) keeps files as objects in <b>containers/buckets</b>, addressed by a key like <code>org-a/cases/1042/photo-1.jpg</code>.</p>
<ul><li>Cheap, durable, effectively unlimited.</li><li>Pods are disposable, so never store user files on a pod's disk.</li><li>Store file <b>metadata</b> (owner, tenant, size, type, key) in your database.</li></ul>` },
  { id: 'signed-urls', t: 'Direct Uploads with Signed URLs',
    b: `<ol class="flow"><li><span>The browser asks your API: "I want to upload photo.jpg (2 MB)".</span></li><li><span>The API checks permission and size, then creates a short-lived <b>signed URL</b> (SAS token on Azure, presigned URL on S3) for one key.</span></li><li><span>The browser uploads straight to storage; your servers never carry the bytes.</span></li><li><span>The browser tells the API it finished; the API records and scans the file.</span></li></ol>`,
    ex: { l: 'ts', c: `
import { BlobServiceClient, BlobSASPermissions } from '@azure/storage-blob';

const container = BlobServiceClient.fromConnectionString(process.env.STORAGE_CONN!).getContainerClient('uploads');
const blob = container.getBlockBlobClient('org-a/cases/1042/' + crypto.randomUUID() + '.jpg');
const url = await blob.generateSasUrl({
  permissions: BlobSASPermissions.parse('cw'),
  expiresOn: new Date(Date.now() + 10 * 60_000),
});` } },
  { id: 'downloads', t: 'Downloads and Streaming',
    b: `<ul><li>Serve private files through short-lived signed read URLs, or stream through your API after a permission check.</li><li>Set <code>Content-Type</code> and <code>Content-Disposition: attachment</code> for downloads.</li><li>Stream big files; never load them fully into memory.</li><li>Put public static assets behind a CDN.</li></ul>` },
  { id: 'safety', t: 'Security and Lifecycle',
    b: `<ul><li>Containers private by default; no public listing.</li><li>Prefix keys by tenant and check tenant on every access.</li><li>Validate type by content, limit size, scan for malware.</li><li>Lifecycle rules move old files to cheaper tiers and delete expired ones.</li><li>Enable soft delete / versioning to recover from mistakes.</li></ul>` }
  ]});

  /* =================== KAFKA =================== */
  T('rabbitmq', { id: 'kafka', name: 'Kafka & Event Streaming', level: 'adv', blurb: 'Topics, partitions, consumer groups, offsets, ordering, retention and exactly-once ideas.', lessons: [
  { id: 'what', t: 'What Kafka Is',
    b: `<p><b>Kafka</b> is a distributed <b>event log</b>. Producers append events to <b>topics</b>; events are kept for a retention period (days, or forever); many consumers can read them independently and even replay history.</p>
<div class="life"><b>Real-life example</b><p>A newspaper archive: every edition is kept; each reader has their own bookmark and can re-read old issues. RabbitMQ is more like a post box: once you take a letter, it's gone.</p></div>` },
  { id: 'partitions', t: 'Partitions, Keys and Ordering',
    b: `<ul><li>A topic is split into <b>partitions</b> for parallelism.</li><li>Events with the same <b>key</b> (e.g. caseId) always go to the same partition, so they stay <b>in order</b>.</li><li>Order is guaranteed only within a partition.</li><li>More partitions = more parallel consumers, but you can't easily reduce them later.</li></ul>` },
  { id: 'groups', t: 'Consumer Groups and Offsets',
    b: `<ul><li>Consumers in the same <b>group</b> share the partitions: each partition goes to one consumer in the group.</li><li>Different groups each get every event (one for search indexing, one for analytics).</li><li>Each group stores its <b>offset</b> (bookmark). Commit it after processing; if you crash before committing, events are re-delivered: consumers must be idempotent.</li></ul>`,
    ex: { l: 'ts', c: `
const consumer = kafka.consumer({ groupId: 'search-indexer' });
await consumer.connect();
await consumer.subscribe({ topic: 'task-events' });
await consumer.run({
  eachMessage: async ({ message }) => {
    const event = JSON.parse(message.value!.toString());
    await searchIndex.upsert(event.task);          // idempotent
  },
});` } },
  { id: 'patterns', t: 'Event Streaming Patterns',
    b: `<ul><li><b>Event-carried state</b>: events carry enough data that consumers don't need to call back.</li><li><b>Change data capture</b> (Debezium): stream every database change into Kafka.</li><li><b>Compacted topics</b> keep the latest event per key (a table as a stream).</li><li><b>Schema registry</b> (Avro/Protobuf/JSON Schema) keeps producers and consumers compatible.</li><li>"Exactly once" in practice = idempotent producers + transactional writes + idempotent consumers.</li></ul>` },
  { id: 'vs', t: 'Kafka or RabbitMQ?',
    b: `<ul><li><b>RabbitMQ</b>: task queues, flexible routing, per-message acks, delays and dead letters. Used in this course's examples.</li><li><b>Kafka</b>: high-volume event streams, replay, many independent consumers, analytics pipelines.</li><li>Many companies run both.</li></ul>` }
  ]});

  /* =================== BACKGROUND JOBS =================== */
  T('kafka', { id: 'jobs', name: 'Background Jobs', level: 'int', blurb: 'Job queues (BullMQ), retries, scheduling, concurrency, progress and observability.', lessons: [
  { id: 'what', t: 'Why Background Jobs',
    b: `<p>Anything slow, retryable or scheduled runs outside the request: emails, exports, imports, image processing, syncing with partners.</p>
<ol class="flow"><li><span>The API validates and enqueues a job, returns 202.</span></li><li><span>A worker picks it up and runs it.</span></li><li><span>On failure it retries with backoff, then lands in a failed list.</span></li><li><span>The UI shows progress or gets a notification when done.</span></li></ol>` },
  { id: 'bullmq', t: 'BullMQ (Redis-based Job Queue)',
    b: `<p><b>BullMQ</b> is a popular Node job queue on Redis, with retries, delays, priorities, rate limits and repeatable jobs.</p>`,
    ex: { l: 'ts', c: `
import { Queue, Worker } from 'bullmq';
const connection = { host: 'localhost', port: 6379 };

export const exports = new Queue('exports', { connection });
await exports.add('tasks-csv', { tenantId: 'org-a', userId: 'u1' },
  { attempts: 5, backoff: { type: 'exponential', delay: 2000 }, removeOnComplete: 1000 });

new Worker('exports', async (job) => {
  await job.updateProgress(10);
  const file = await buildCsv(job.data.tenantId);
  await job.updateProgress(100);
  return { url: await upload(file) };
}, { connection, concurrency: 4 });` } },
  { id: 'design', t: 'Designing Good Jobs',
    b: `<ul><li><b>Idempotent</b>: safe to run twice.</li><li><b>Small payloads</b>: pass ids, not whole records; load fresh data in the worker.</li><li><b>Timeouts</b> and <b>concurrency limits</b> per job type.</li><li><b>Chunking</b>: split huge jobs into many small ones.</li><li><b>Visibility</b>: dashboards for waiting, active, failed; alerts on failures.</li><li>Carry the tenant and user in the job and re-check permissions.</li></ul>` },
  { id: 'scheduling', t: 'Scheduled and Recurring Jobs',
    b: `<ul><li>Cron-style repeatable jobs ("every night at 02:00").</li><li>Make sure only one instance runs each scheduled run (leases, unique job ids).</li><li>Decide what happens after downtime: run missed runs once, all, or skip (misfire policy).</li></ul>` }
  ]});

  /* =================== MULTI-TENANT DATA =================== */
  T('security', { id: 'multitenancy', name: 'Multi-Tenant Data Design', level: 'adv', blurb: 'Shared tables, schema or database per tenant, row-level security, noisy neighbours, tenant ops.', lessons: [
  { id: 'models', t: 'Three Ways to Separate Tenants',
    b: `<div class="tw"><table><tr><th>Model</th><th>How</th><th>Pros</th><th>Cons</th></tr>
<tr><td>Shared tables</td><td>One set of tables, a tenant_id column on every row</td><td>Cheapest, simplest ops</td><td>One missing filter leaks data</td></tr>
<tr><td>Schema per tenant</td><td>Same tables in a separate schema per tenant</td><td>Stronger isolation, per-tenant backups</td><td>Migrations run N times</td></tr>
<tr><td>Database per tenant</td><td>Separate database (or server)</td><td>Strongest isolation, per-tenant scaling</td><td>Most expensive, many connections</td></tr></table></div>
<p>Many platforms mix: shared tables for most tenants, dedicated databases for the largest or most regulated.</p>` },
  { id: 'rls', t: 'Row-Level Security in Postgres',
    b: `<p><b>Row-level security</b> (RLS) makes the database itself enforce the tenant filter, as a second line of defence.</p>`,
    ex: { l: 'sql', c: `
ALTER TABLE task ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON task
  USING (tenant_id = current_setting('app.tenant_id')::uuid);

-- per request / transaction, set by the application:
SET LOCAL app.tenant_id = '6f1c…';
SELECT * FROM task;   -- only this tenant's rows, even if the query forgot the filter` } },
  { id: 'context', t: 'Carrying Tenant Context Safely',
    b: `<ul><li>Resolve the tenant once from the verified session or token.</li><li>Store it in request context (AsyncLocalStorage) and pass it into every query, cache key, search filter, job and event.</li><li>Background jobs and consumers must carry the tenant in their payload and set the context themselves.</li><li>Test every endpoint with a second tenant.</li></ul>` },
  { id: 'noisy', t: 'Noisy Neighbours and Tenant Operations',
    b: `<ul><li>Per-tenant rate limits, job concurrency limits and quotas.</li><li>Partition big tables by tenant or time.</li><li>Per-tenant feature flags and configuration.</li><li>Tenant onboarding/offboarding scripts: create, export, delete all data.</li><li>Metrics and logs tagged by tenant.</li></ul>` }
  ]});

  /* =================== EMAIL & PAYMENTS =================== */
  T('multitenancy', { id: 'email-payments', name: 'Email, Notifications & Payments', level: 'int', blurb: 'Transactional email, templates and deliverability; notification channels; payments and webhooks.', lessons: [
  { id: 'email', t: 'Sending Transactional Email',
    b: `<ul><li>Use a provider (SendGrid, Amazon SES, Azure Communication Services, Postmark) rather than your own mail server.</li><li>Send from a background job, never inside the request.</li><li>Templates with variables, plain-text versions, and localisation.</li><li>Deliverability: SPF, DKIM and DMARC records on your domain, a consistent sender, unsubscribe links for non-essential mail.</li><li>Handle bounces and complaints via provider webhooks.</li></ul>` },
  { id: 'notifications', t: 'Notification Channels',
    b: `<ul><li>Channels: in-app (bell + SSE), email, SMS, push, chat (Teams/Slack).</li><li>User preferences per type and channel.</li><li><b>Digests</b> instead of 50 separate emails.</li><li>One "notification" event fanned out to channels by a notification service.</li></ul>` },
  { id: 'payments', t: 'Payments Basics',
    b: `<ul><li>Use a payment provider (Stripe, Razorpay, Adyen); never handle raw card numbers yourself (PCI rules).</li><li>Typical flow: create a payment intent on the server → the browser confirms with the provider's UI → the provider calls your <b>webhook</b> with the result.</li><li>Trust the webhook (signature-verified), not the browser's "success" redirect.</li><li>Make payment handling idempotent (provider event ids).</li><li>Store amounts in minor units (paise, cents) as integers.</li></ul>`,
    ex: { l: 'ts', c: `
@Post('webhooks/payments')
async paymentWebhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') sig: string) {
  const event = stripe.webhooks.constructEvent(req.rawBody!, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  if (await this.events.alreadyProcessed(event.id)) return { ok: true };
  if (event.type === 'payment_intent.succeeded') await this.orders.markPaid(event.data.object.metadata.orderId);
  await this.events.markProcessed(event.id);
  return { ok: true };
}` } }
  ]});

  /* =================== OTHER LANGUAGES =================== */
  T('email-payments', { id: 'other-langs', name: 'Other Backend Languages', level: 'int', blurb: 'Java/Spring, Python/FastAPI, Go and C#/.NET: the same concepts in other ecosystems.', lessons: [
  { id: 'map', t: 'The Same Concepts Everywhere',
    b: `<div class="tw"><table><tr><th>Concept</th><th>Node/NestJS</th><th>Java</th><th>Python</th><th>Go</th><th>C#</th></tr>
<tr><td>Framework</td><td>NestJS</td><td>Spring Boot</td><td>FastAPI / Django</td><td>net/http, Gin</td><td>ASP.NET Core</td></tr>
<tr><td>ORM</td><td>TypeORM, Prisma</td><td>JPA/Hibernate</td><td>SQLAlchemy</td><td>sqlc, GORM</td><td>Entity Framework</td></tr>
<tr><td>DI</td><td>Built in</td><td>Built in</td><td>FastAPI Depends</td><td>Manual</td><td>Built in</td></tr>
<tr><td>Packages</td><td>npm/bun</td><td>Maven/Gradle</td><td>pip/uv</td><td>go modules</td><td>NuGet</td></tr></table></div>
<p>Controllers, services, DTO validation, migrations, queues, tests and Docker images look almost the same in each.</p>` },
  { id: 'spring', t: 'Java and Spring Boot',
    ex: { l: 'java', c: `
@RestController
@RequestMapping("/tasks")
public class TaskController {
  private final TaskService service;
  public TaskController(TaskService service) { this.service = service; }

  @PostMapping
  public ResponseEntity<Task> create(@Valid @RequestBody CreateTaskDto dto) {
    return ResponseEntity.status(201).body(service.create(dto));
  }
}` },
    b: `<p>Very common in enterprises and banks. Strong typing, mature tooling, JVM performance. Annotations play the role of decorators.</p>` },
  { id: 'python', t: 'Python and FastAPI',
    ex: { l: 'python', c: `
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class CreateTask(BaseModel):
    title: str = Field(min_length=1, max_length=200)

@app.post("/tasks", status_code=201)
async def create_task(dto: CreateTask):
    return await tasks.create(dto)` },
    b: `<p>Dominant in data and AI work. FastAPI uses type hints for validation (Pydantic) and generates OpenAPI automatically.</p>` },
  { id: 'go', t: 'Go',
    ex: { l: 'go', c: `
func createTask(w http.ResponseWriter, r *http.Request) {
	var dto CreateTask
	if err := json.NewDecoder(r.Body).Decode(&dto); err != nil || dto.Title == "" {
		http.Error(w, "invalid input", http.StatusBadRequest)
		return
	}
	task, err := store.Create(r.Context(), dto)
	if err != nil { http.Error(w, "internal error", 500); return }
	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(task)
}` },
    b: `<p>Simple, fast, compiled to one binary. Popular for infrastructure tools (Docker, Kubernetes, Terraform are written in Go) and high-throughput services. Explicit error handling instead of exceptions.</p>` },
  { id: 'dotnet', t: 'C# and .NET',
    ex: { l: 'csharp', c: `
app.MapPost("/tasks", async (CreateTask dto, TaskService service) =>
{
    var task = await service.CreateAsync(dto);
    return Results.Created($"/tasks/{task.Id}", task);
});` },
    b: `<p>Strong in enterprises using Microsoft and Azure. ASP.NET Core is fast and full-featured; Entity Framework is its ORM.</p>` }
  ]});

  /* ---------- overviews / recaps ---------- */
  OR('graphql', 'GraphQL & gRPC', { what: `<p>Two alternatives to REST: GraphQL for flexible client queries, gRPC for fast typed service calls.</p>`, why: `<p>Some clients need exactly-shaped data in one call; some services need speed and strict contracts.</p>`, life: `<p>REST is a set menu, GraphQL is ordering à la carte, gRPC is the kitchen's internal order slips.</p>`, terms: [['Schema', 'Typed description of the API.'], ['Resolver', 'Function returning one field.'], ['DataLoader', 'Batches lookups to avoid N+1.'], ['Protobuf', 'Binary message format for gRPC.']], know: ['GraphQL schema, queries and mutations.', 'Resolvers and DataLoader.', 'GraphQL security and evolution.', 'gRPC services, protobuf and streaming.'], mistakes: ['No depth/cost limits on GraphQL.', 'Reusing protobuf field numbers.'], next: `<p><a href="#api-gateway-overview">API Gateways</a>.</p>` });
  OR('api-gateway', 'API Gateways', { what: `<p>A single front door that routes and protects many backend services.</p>`, why: `<p>Without one, every service re-implements TLS, auth checks, rate limits and logging.</p>`, life: `<p>A building reception desk that checks visitors and sends them to the right floor.</p>`, terms: [['Gateway', 'Edge routing and policy layer.'], ['BFF', 'UI-specific backend.'], ['Canary', 'Small share of traffic to a new version.']], know: ['What gateways do.', 'Gateway vs BFF.', 'Common gateway patterns.'], mistakes: ['Business logic in the gateway.', 'Services reachable around the gateway.'], next: `<p><a href="#sql-overview">SQL</a>.</p>` });
  OR('nosql', 'NoSQL', { what: `<p>Databases that store data as documents, key-values, wide columns or graphs instead of relational tables.</p>`, why: `<p>Some access patterns (huge scale lookups, flexible documents) fit them better.</p>`, life: `<p>Filing whole folders per customer (documents) instead of separate cabinets for addresses, orders and invoices (tables).</p>`, terms: [['Document', 'A JSON-like record.'], ['Collection', 'A group of documents.'], ['Embed / reference', 'Store inside / point to.'], ['Aggregation pipeline', 'Stages that transform documents.']], know: ['Kinds of NoSQL stores.', 'MongoDB CRUD and indexes.', 'Embedding vs referencing.', 'Choosing SQL or NoSQL.'], mistakes: ['Unbounded arrays inside documents.', 'No indexes on query fields.'], next: `<p><a href="#storage-overview">File &amp; Object Storage</a>.</p>` });
  OR('storage', 'File & Object Storage', { what: `<p>Cloud storage for files and blobs, addressed by keys.</p>`, why: `<p>Uploads, exports, images and documents don't belong in databases or on disposable pods.</p>`, life: `<p>A huge, cheap self-storage warehouse: you get a labelled locker per item and a temporary key for visitors.</p>`, terms: [['Bucket / container', 'Top-level group of objects.'], ['Object key', 'The file\'s path-like name.'], ['Signed URL / SAS', 'Short-lived permission for one object.'], ['Lifecycle rule', 'Auto-tiering and deletion.']], know: ['Object storage basics.', 'Direct uploads with signed URLs.', 'Safe downloads and streaming.', 'Security and lifecycle.'], mistakes: ['Public containers.', 'Files saved on pod disks.', 'No tenant prefix or check.'], next: `<p><a href="#rabbitmq-overview">RabbitMQ</a> and <a href="#kafka-overview">Kafka</a>.</p>` });
  OR('kafka', 'Kafka', { what: `<p>A distributed event log for high-volume streams that many consumers read and replay.</p>`, why: `<p>When many systems need the same events, or you need history and replay, a log beats a queue.</p>`, life: `<p>A newspaper archive with a bookmark per reader.</p>`, terms: [['Topic', 'A named stream of events.'], ['Partition', 'An ordered slice of a topic.'], ['Consumer group', 'Consumers sharing a topic\'s work.'], ['Offset', 'A consumer\'s position.'], ['Retention', 'How long events are kept.']], know: ['Topics, partitions and keys.', 'Consumer groups and offsets.', 'Streaming patterns and schemas.', 'Kafka vs RabbitMQ.'], mistakes: ['Expecting global ordering.', 'Committing offsets before processing.'], next: `<p><a href="#jobs-overview">Background Jobs</a>.</p>` });
  OR('jobs', 'Background Jobs', { what: `<p>Work that runs outside user requests: slow, retryable or scheduled tasks.</p>`, why: `<p>Users shouldn't wait for emails or exports, and failures should retry automatically.</p>`, life: `<p>A dry cleaner: you drop off clothes, get a ticket, and collect later.</p>`, terms: [['Job', 'A unit of background work.'], ['Worker', 'Process that runs jobs.'], ['Backoff', 'Growing wait between retries.'], ['Repeatable job', 'Runs on a schedule.']], know: ['When to use jobs.', 'BullMQ basics.', 'Idempotent, chunked, observable jobs.', 'Scheduling and misfire policies.'], mistakes: ['Huge payloads in jobs.', 'No tenant or permission context in jobs.'], next: `<p><a href="#redis-overview">Redis</a>.</p>` });
  OR('multitenancy', 'Multi-Tenant Data Design', { what: `<p>How one system safely serves many customer organisations.</p>`, why: `<p>A single tenant leak can end customer trust; isolation must be designed, not hoped for.</p>`, life: `<p>An apartment block: shared building, locked flats, separate meters.</p>`, terms: [['Tenant', 'One customer organisation.'], ['RLS', 'Database-enforced row filters.'], ['Schema per tenant', 'Separate table sets.'], ['Noisy neighbour', 'One tenant hurting others\' performance.']], know: ['The three isolation models.', 'Postgres row-level security.', 'Carrying tenant context everywhere.', 'Per-tenant limits and operations.'], mistakes: ['Tenant from request body.', 'Jobs and caches without tenant.'], next: `<p><a href="#email-payments-overview">Email, Notifications &amp; Payments</a>.</p>` });
  OR('email-payments', 'Email, Notifications & Payments', { what: `<p>Reaching users outside the app and taking money safely.</p>`, why: `<p>These are where mistakes are most visible: spam folders, duplicate emails, double charges.</p>`, life: `<p>A post office for messages and a bank teller for money: both need receipts and checks.</p>`, terms: [['Transactional email', 'Triggered by user actions.'], ['SPF/DKIM/DMARC', 'Email authentication records.'], ['Payment intent', 'A server-created payment attempt.'], ['Webhook', 'Provider calls your API with results.']], know: ['Reliable transactional email.', 'Notification channels and preferences.', 'Payment flows with verified webhooks.'], mistakes: ['Sending email inside requests.', 'Trusting browser redirects for payment success.'], next: `<p><a href="#other-langs-overview">Other Backend Languages</a>.</p>` });
  OR('other-langs', 'Other Backend Languages', { what: `<p>A tour of Java, Python, Go and C# backends.</p>`, why: `<p>You'll meet them in integrations, other teams and future jobs; the concepts transfer directly.</p>`, life: `<p>The same recipe written in different languages: ingredients and steps don't change.</p>`, terms: [['Spring Boot', 'Java framework.'], ['FastAPI', 'Python framework.'], ['Go modules', 'Go packaging.'], ['ASP.NET Core', '.NET framework.']], know: ['How concepts map across ecosystems.', 'A minimal endpoint in each language.'], mistakes: ['Assuming another language means different fundamentals.'], next: `<p>On to <a href="#docker-overview">DevOps</a>.</p>` });

  S.kafka = [{ t: 'Events processed out of order', s: 'A case shows "closed" then "reopened" in the wrong order in the analytics system.', h: ['Events for one case went to different partitions (random keys).', 'Use the caseId as the message key so each case stays in one partition.', 'Add a version number and ignore older versions in consumers.'] }];
  S.storage = [{ t: 'Customer files exposed', s: 'A storage container was set to public read during testing and stayed that way.', h: ['Make it private immediately.', 'Check access logs for downloads.', 'Rotate any shared keys; switch to short-lived signed URLs.', 'Add a policy that blocks public containers.'] }];
  S['email-payments'] = [{ t: 'Customer charged twice', s: 'A payment webhook was delivered twice and two orders were fulfilled.', h: ['Refund the duplicate.', 'Store processed provider event ids and skip repeats.', 'Add a unique constraint on the event id.'] }];
  S.multitenancy = [{ t: 'A report shows another tenant\'s rows', s: 'A new reporting query joined two tables but filtered tenant only on one.', h: ['Disable the report.', 'Fix the query to filter both tables.', 'Enable RLS on those tables as a backstop.', 'Add a cross-tenant test for every report.'] }];
})();

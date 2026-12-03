(function (D) {
  function L(k, t) { return '<a href="#' + k + '">' + t + '</a>'; }
  function checklist(topic, groups) {
    return '<p>Every concept in this topic, grouped from basic to edge cases. Click any concept to open the lesson that teaches it.</p>' +
      groups.map(function (g) {
        return '<h3>' + g[0] + '</h3><div class="tw"><table><tr><th>Concept</th><th>Lesson</th></tr>' +
          g[1].map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + L(topic + '-' + r[1], r[2] || 'Open') + '</td></tr>'; }).join('') + '</table></div>';
      }).join('');
  }

/* ================================ NODE ================================ */
D.node = (D.node || []).concat([
{ after: 'event-loop', id: 'loop-phases', t: 'Event Loop Phases, nextTick and setImmediate',
  b: `<p>Node's loop runs in phases: <b>timers</b> (setTimeout/setInterval) → pending callbacks → <b>poll</b> (I/O) → <b>check</b> (setImmediate) → close callbacks. Between every callback, Node drains two queues first:</p>
<ol class="flow"><li><span><code>process.nextTick</code> queue (highest priority).</span></li><li><span>Promise microtasks (<code>.then</code>, <code>await</code>, <code>queueMicrotask</code>).</span></li></ol>
<ul><li>Recursive <code>nextTick</code> can starve I/O; prefer <code>setImmediate</code> to yield.</li><li>Inside an I/O callback, <code>setImmediate</code> always runs before a 0 ms <code>setTimeout</code>.</li></ul>`,
  ex: { l: 'js', c: `
// node phases.js
const fs = require('node:fs');
fs.readFile(__filename, () => {
  setTimeout(() => console.log('5 timeout'), 0);
  setImmediate(() => console.log('4 immediate (check phase first after I/O)'));
  process.nextTick(() => console.log('2 nextTick'));
  Promise.resolve().then(() => console.log('3 promise'));
  console.log('1 I/O callback');
});` } },
{ after: 'shutdown', id: 'crypto', t: 'Crypto: Hashes, Random IDs, HMAC and Safe Comparison',
  b: `<ul><li><code>crypto.randomUUID()</code> and <code>randomBytes()</code> for ids and tokens (never <code>Math.random()</code> for secrets).</li><li><code>createHash('sha256')</code> for fingerprints and checksums (not passwords).</li><li><code>createHmac</code> signs data with a secret (webhooks, internal tokens).</li><li><code>timingSafeEqual</code> compares secrets without leaking timing.</li><li>Passwords: <code>scrypt</code> or argon2 (slow, salted).</li></ul>`,
  ex: { l: 'js', c: `
const crypto = require('node:crypto');
console.log(crypto.randomUUID());
console.log(crypto.createHash('sha256').update('tasks.csv contents').digest('hex').slice(0, 16));

const secret = 'webhook-secret';
const body = JSON.stringify({ event: 'task.created', id: 7 });
const signature = crypto.createHmac('sha256', secret).update(body).digest('hex');
const received = signature;                       // what the sender put in a header
const ok = crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(received));
console.log('signature valid?', ok);

const salt = crypto.randomBytes(16);
console.log('scrypt hash', crypto.scryptSync('pa55word', salt, 32).toString('hex').slice(0, 16));` } },
{ id: 'async-context', t: 'AsyncLocalStorage: Request Context',
  b: `<p><code>AsyncLocalStorage</code> keeps a value (request id, user, tenant) available to every async call made while handling one request, without passing it through every function.</p>`,
  ex: { l: 'js', c: `
const { AsyncLocalStorage } = require('node:async_hooks');
const ctx = new AsyncLocalStorage();

function log(msg) { const c = ctx.getStore(); console.log('[' + (c?.requestId ?? '-') + '/' + (c?.tenant ?? '-') + ']', msg); }
async function loadTasks() { await new Promise(r => setTimeout(r, 10)); log('loaded tasks'); }

for (const [requestId, tenant] of [['r1', 'org-a'], ['r2', 'org-b']]) {
  ctx.run({ requestId, tenant }, async () => { log('start'); await loadTasks(); });
}` } },
{ id: 'http-client', t: 'Calling Other Services: fetch, Timeouts and Retries',
  b: `<ul><li>Node has built-in <code>fetch</code> (powered by undici). Axios and got are common alternatives.</li><li><b>Always set a timeout</b>: <code>signal: AbortSignal.timeout(5000)</code>.</li><li>Retry only safe/idempotent requests, with exponential backoff and jitter; respect <code>Retry-After</code>.</li><li>Reuse connections (keep-alive is on by default with undici).</li><li>Check <code>res.ok</code>: fetch doesn't throw on 4xx/5xx.</li><li>Never forward internal tokens to URLs you don't control.</li></ul>`,
  ex: { l: 'js', c: `
async function getJson(url, { retries = 2 } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
      if (res.status >= 500 && attempt < retries) throw new Error('server ' + res.status);
      if (!res.ok) throw Object.assign(new Error('HTTP ' + res.status), { status: res.status });
      return await res.json();
    } catch (err) {
      if (attempt >= retries || err.status) throw err;
      await new Promise(r => setTimeout(r, 200 * 2 ** attempt + Math.random() * 100));
    }
  }
}` } },
{ after: 'packages', id: 'package-json', t: 'package.json in Depth and Semver',
  b: `<ul><li><code>"type": "module"</code> makes <code>.js</code> files ES modules.</li><li><code>"exports"</code> defines a package's public entry points (and hides internals).</li><li><code>"engines"</code> declares the Node version; <code>"bin"</code> exposes CLI commands.</li><li><b>Semver ranges</b>: <code>^1.4.2</code> allows 1.x.x ≥ 1.4.2; <code>~1.4.2</code> allows 1.4.x; <code>1.4.2</code> exact. Pin exact versions for apps that must be reproducible; the lockfile pins everything.</li><li>Lifecycle scripts: <code>preinstall</code>, <code>postinstall</code>, <code>prepare</code> run automatically (supply-chain risk in third-party packages).</li><li><b>Workspaces</b> link local packages in a monorepo; <code>peerDependencies</code> let the host choose shared versions.</li><li><code>npm ci</code> / <code>bun install --frozen-lockfile</code> install exactly the lockfile.</li></ul>`,
  ex: { l: 'json', c: `
{
  "name": "@acme/tasks-sdk",
  "version": "1.4.2",
  "type": "module",
  "exports": { ".": { "types": "./dist/index.d.ts", "import": "./dist/index.js" } },
  "engines": { "node": ">=22" },
  "peerDependencies": { "rxjs": "^7.8.0" },
  "scripts": { "build": "tsc -p .", "test": "node --test", "prepare": "npm run build" }
}` } },
{ after: 'debugging', id: 'node-test', t: 'Built-in Test Runner',
  b: `<p>Node ships a test runner (<code>node --test</code>) and <code>node:assert</code>, enough for libraries and scripts without extra dependencies. Larger apps usually use Vitest or Jest.</p>`,
  ex: { l: 'js', c: `
// tasks.test.mjs  →  node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';

const open = (tasks) => tasks.filter(t => !t.done);

test('keeps only open tasks', () => {
  assert.deepEqual(open([{ done: true }, { done: false }]), [{ done: false }]);
});` } },
{ id: 'diagnostics', t: 'Diagnostics: Profiles, Heap Snapshots and Flags',
  b: `<ul><li><code>node --cpu-prof app.js</code> writes a CPU profile; open it in Chrome DevTools.</li><li><code>node --heapsnapshot-signal=SIGUSR2</code>, then <code>kill -USR2 &lt;pid&gt;</code> to snapshot memory; compare two snapshots to find leaks.</li><li><code>--max-old-space-size=2048</code> raises the heap limit (match the container memory limit, leave headroom).</li><li><code>--env-file=.env</code> loads env vars without a library; <code>--watch</code> restarts on change.</li><li>The permission model (<code>--permission</code>) restricts file system and child-process access.</li><li>Exit codes: <code>0</code> ok, <code>1</code> uncaught error, <code>137</code> killed (often out of memory), <code>143</code> SIGTERM.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'Node.js Concept Checklist',
  b: checklist('node', [
    ['Basics', [['What Node is, running files', 'intro', 'Introduction'], ['Event loop basics', 'event-loop', 'Event Loop'], ['Packages, npm, bun, lockfiles', 'packages', 'Packages'], ['package.json, exports, engines, semver, workspaces', 'package-json', 'package.json'], ['CommonJS vs ES modules', 'modules', 'Modules'], ['A plain HTTP server', 'http-server', 'HTTP Server'], ['fs and path', 'fs-path', 'Files']]],
    ['Intermediate', [['Streams, buffers, pipeline', 'streams', 'Streams'], ['EventEmitter and callbacks', 'events', 'Events'], ['Child processes and worker threads', 'threads', 'Threads'], ['Env vars and config', 'config', 'Config'], ['Calling services: fetch, timeouts, retries', 'http-client', 'HTTP Client'], ['Built-in test runner', 'node-test', 'node:test'], ['Debugging and logging', 'debugging', 'Debugging']]],
    ['Advanced', [['Loop phases, nextTick vs setImmediate', 'loop-phases', 'Loop Phases'], ['Errors and graceful shutdown', 'shutdown', 'Shutdown'], ['Crypto, HMAC, timingSafeEqual', 'crypto', 'Crypto'], ['AsyncLocalStorage', 'async-context', 'Async Context'], ['CPU/heap profiling, flags, exit codes', 'diagnostics', 'Diagnostics']]]
  ]) }
]);

/* ================================ NESTJS ================================ */
D.nestjs = (D.nestjs || []).concat([
{ after: 'providers', id: 'custom-providers', t: 'Custom Providers and Async Factories',
  b: `<ul><li><code>{ provide: TOKEN, useValue }</code>, <code>useClass</code>, <code>useExisting</code>, and <code>useFactory</code> with <code>inject: [Dep]</code>.</li><li>Async factories: Nest waits for the promise before the app starts (open a connection, load remote config).</li><li>Non-class tokens: strings or symbols, injected with <code>@Inject(TOKEN)</code>.</li><li>Optional dependencies: <code>@Optional()</code>.</li></ul>`,
  ex: { l: 'ts', c: `
export const SEARCH_CLIENT = Symbol('SEARCH_CLIENT');

@Module({
  providers: [{
    provide: SEARCH_CLIENT,
    inject: [SearchSettings],
    useFactory: async (s: SearchSettings) => {
      const client = new MeiliSearch({ host: s.url, apiKey: s.key });
      await client.health();                // fail fast at start-up
      return client;
    },
  }],
  exports: [SEARCH_CLIENT],
})
export class SearchModule {}

@Injectable()
export class TaskSearch { constructor(@Inject(SEARCH_CLIENT) private readonly client: MeiliSearch) {} }` } },
{ id: 'module-ref', t: 'ModuleRef, forwardRef and Lazy Modules',
  b: `<ul><li><code>ModuleRef.get(Token)</code> fetches a provider at runtime; <code>resolve()</code> for request-scoped ones.</li><li><code>forwardRef(() =&gt; OtherService)</code> breaks circular dependencies, but a cycle usually means the boundary needs redesign.</li><li><code>LazyModuleLoader</code> loads rarely used modules on first use (faster start-up for CLIs and serverless).</li><li>Discovery: <code>DiscoveryService</code> + <code>Reflector</code> find all providers with a decorator (how schedulers and event handlers are wired).</li></ul>` },
{ after: 'dto', id: 'custom-validators', t: 'Custom Validators and Validation Groups',
  b: `<ul><li>Write a reusable rule with <code>@ValidatorConstraint</code> + <code>registerDecorator</code>.</li><li>Async validators can check the database (inject services by enabling <code>useContainer</code>).</li><li><code>groups</code> apply different rules for create vs update.</li><li><code>PartialType</code>, <code>PickType</code>, <code>OmitType</code> (from @nestjs/swagger or mapped-types) derive DTOs without copying.</li></ul>`,
  ex: { l: 'ts', c: `
export function IsProjectCode(options?: ValidationOptions) {
  return (object: object, propertyName: string) => registerDecorator({
    name: 'isProjectCode', target: object.constructor, propertyName, options,
    validator: { validate: (v: unknown) => typeof v === 'string' && /^[A-Z]{3}-\\d{3,}$/.test(v),
                 defaultMessage: () => 'code must look like APP-123' },
  });
}

export class CreateListDto { @IsProjectCode() code!: string; @IsString() name!: string; }
export class UpdateListDto extends PartialType(CreateListDto) {}` } },
{ id: 'serialization', t: 'Serialization: Exclude, Expose and Groups',
  b: `<p>Control what leaves your API: never return password hashes, internal flags or other tenants' data by accident.</p>`,
  ex: { l: 'ts', c: `
export class UserView {
  @Expose() id!: string;
  @Expose() name!: string;
  @Exclude() passwordHash!: string;
  @Expose({ groups: ['admin'] }) lastLoginIp!: string;
  constructor(partial: Partial<UserView>) { Object.assign(this, partial); }
}

@UseInterceptors(ClassSerializerInterceptor)
@SerializeOptions({ excludeExtraneousValues: true, groups: ['user'] })
@Get(':id')
async find(@Param('id', ParseUUIDPipe) id: string) { return new UserView(await this.users.find(id)); }` } },
{ after: 'errors', id: 'enhancer-order', t: 'Enhancer Scopes and Execution Order',
  b: `<p>Guards, interceptors, pipes and filters can be bound <b>globally</b>, per <b>controller</b> or per <b>route</b>.</p>
<ol class="flow"><li><span>Middleware (global, then module-bound).</span></li><li><span>Guards: global → controller → route.</span></li><li><span>Interceptors (before): global → controller → route.</span></li><li><span>Pipes: global → controller → route → parameter.</span></li><li><span>Handler.</span></li><li><span>Interceptors (after): route → controller → global.</span></li><li><span>Exception filters: route → controller → global (the first matching one handles it).</span></li></ol>
<p>Global enhancers registered with <code>APP_GUARD</code>/<code>APP_INTERCEPTOR</code> providers can use DI; <code>app.useGlobalGuards()</code> cannot inject.</p>` },
{ after: 'swagger', id: 'versioning', t: 'API Versioning',
  b: `<ul><li><code>app.enableVersioning({ type: VersioningType.URI })</code> → <code>/v1/tasks</code>, <code>/v2/tasks</code>.</li><li>Also: header, media-type or custom versioning.</li><li><code>@Version('2')</code> on a controller or route; <code>VERSION_NEUTRAL</code> for routes shared by all versions.</li><li>Keep old versions until clients migrate; announce deprecation with a date.</li></ul>` },
{ id: 'microservices', t: 'Microservice Transports and Message Handlers',
  b: `<ul><li>Nest can listen on transports other than HTTP: RabbitMQ, Kafka, Redis, NATS, gRPC, TCP.</li><li><code>@MessagePattern('tasks.get')</code>: request/response over the transport.</li><li><code>@EventPattern('task.created')</code>: fire-and-forget events.</li><li><b>Hybrid apps</b>: one process serves HTTP and consumes messages (<code>app.connectMicroservice(...)</code>).</li><li>Many teams use transport libraries directly (e.g. <code>@golevelup/nestjs-rabbitmq</code>) for full control of exchanges and acks.</li></ul>`,
  ex: { l: 'ts', c: `
@Controller()
export class TaskEvents {
  @EventPattern('task.created')
  async onCreated(@Payload() data: { id: string }, @Ctx() ctx: RmqContext) {
    await this.search.index(data.id);
    ctx.getChannelRef().ack(ctx.getMessage());
  }
}` } },
{ id: 'realtime', t: 'WebSocket Gateways and SSE',
  b: `<ul><li><code>@WebSocketGateway()</code> + <code>@SubscribeMessage('join')</code> for two-way sockets (Socket.IO or ws adapter); authenticate in <code>handleConnection</code>.</li><li><code>@Sse('events')</code> returns an <code>Observable&lt;MessageEvent&gt;</code> for one-way server push.</li><li>Scale across pods with a Redis or RabbitMQ adapter so events reach every instance.</li></ul>`,
  ex: { l: 'ts', c: `
@Sse('tasks/events')
events(@CurrentUser() user: UserInfo): Observable<MessageEvent> {
  return this.bus.forTenant(user.tenantId).pipe(map(e => ({ data: e }) as MessageEvent));
}` } },
{ id: 'health-cache-throttle', t: 'Health Checks, Caching and Rate Limiting',
  b: `<ul><li><b>@nestjs/terminus</b>: <code>/health</code> endpoints that check the database, memory, disk and dependencies (for Kubernetes probes).</li><li><b>CacheModule</b> + <code>CacheInterceptor</code> or manual <code>cache.get/set</code> (in-memory or Redis store); remember tenant-scoped keys.</li><li><b>@nestjs/throttler</b>: per-IP or per-user rate limits with <code>@Throttle()</code> and <code>@SkipThrottle()</code>.</li><li><b>helmet</b> (security headers), <b>compression</b>, CORS via <code>app.enableCors({ origin: [...], credentials: true })</code>.</li></ul>`,
  ex: { l: 'ts', c: `
@Get('health/ready')
@HealthCheck()
ready() {
  return this.health.check([
    () => this.db.pingCheck('postgres', { timeout: 1500 }),
    () => this.memory.checkHeap('heap', 1_500 * 1024 * 1024),
  ]);
}` } },
{ id: 'cqrs', t: 'CQRS Module',
  b: `<p><code>@nestjs/cqrs</code> separates <b>commands</b> (change state) from <b>queries</b> (read state), each with its own handler, plus <b>events</b> and <b>sagas</b> that react to events. Useful in complex domains; overkill for simple CRUD.</p>`,
  ex: { l: 'ts', c: `
export class CompleteTaskCommand { constructor(public readonly id: string, public readonly user: UserInfo) {} }

@CommandHandler(CompleteTaskCommand)
export class CompleteTaskHandler implements ICommandHandler<CompleteTaskCommand> {
  constructor(private readonly repo: TaskRepository, private readonly events: EventBus) {}
  async execute({ id, user }: CompleteTaskCommand) {
    const task = await this.repo.complete(id, user.tenantId);
    this.events.publish(new TaskCompletedEvent(task.id));
  }
}

// controller: await this.commandBus.execute(new CompleteTaskCommand(id, user));` } },
{ id: 'standalone', t: 'Standalone Apps, Scripts and Platform Choice',
  b: `<ul><li><code>NestFactory.createApplicationContext(AppModule)</code> boots DI without HTTP: for CLI scripts, migrations, seeders and workers.</li><li><b>Platform</b>: Express (default, biggest ecosystem) or Fastify (faster, different plugin model).</li><li><code>app.enableShutdownHooks()</code> + clean close of connections in scripts too.</li></ul>`,
  ex: { l: 'ts', c: `
// scripts/reindex.ts
const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
await app.get(TaskSearch).reindexAll();
await app.close();` } },
{ after: '$end', id: 'checklist', t: 'NestJS Concept Checklist',
  b: checklist('nestjs', [
    ['Basics', [['What Nest is, request order', 'intro', 'Introduction'], ['Controllers and routes', 'controllers', 'Controllers'], ['Providers and DI', 'providers', 'Providers'], ['DTOs and validation', 'dto', 'DTOs'], ['Exceptions and error shape', 'errors', 'Errors']]],
    ['Intermediate', [['Custom providers, async factories, tokens', 'custom-providers', 'Custom Providers'], ['Dynamic and global modules', 'modules-deep', 'Modules'], ['ModuleRef, forwardRef, lazy modules', 'module-ref', 'ModuleRef'], ['Configuration', 'config', 'Config'], ['Built-in and custom pipes', 'pipes', 'Pipes'], ['Custom validators, groups, mapped types', 'custom-validators', 'Custom Validators'], ['Custom decorators', 'decorators', 'Decorators'], ['Guards', 'guards', 'Guards'], ['Exception filters', 'filters', 'Filters'], ['Middleware and interceptors', 'middleware', 'Middleware'], ['Interceptors in depth', 'interceptors', 'Interceptors'], ['Enhancer scopes and order', 'enhancer-order', 'Execution Order'], ['Serialization', 'serialization', 'Serialization'], ['Testing and e2e', 'testing', 'Testing']]],
    ['Advanced', [['Lifecycle hooks and shutdown', 'lifecycle', 'Lifecycle'], ['Scheduling and events', 'scheduling-events', 'Scheduling'], ['File uploads', 'uploads', 'Uploads'], ['Swagger', 'swagger', 'Swagger'], ['Versioning', 'versioning', 'Versioning'], ['Microservice transports', 'microservices', 'Microservices'], ['WebSockets and SSE', 'realtime', 'Real-time'], ['Health, caching, throttling, helmet', 'health-cache-throttle', 'Health & Limits'], ['CQRS', 'cqrs', 'CQRS'], ['Provider scopes, AsyncLocalStorage', 'scopes', 'Scopes'], ['Standalone apps, Express vs Fastify', 'standalone', 'Standalone'], ['Supertest e2e', 'e2e', 'E2E']]]
  ]) }
]);

/* ================================ API DESIGN ================================ */
D.api = (D.api || []).concat([
{ after: 'resources', id: 'conventions', t: 'Naming and Data Conventions',
  b: `<ul><li>Plural nouns, lowercase, hyphens in paths: <code>/custom-lists</code>.</li><li>One casing for JSON fields everywhere (usually camelCase).</li><li>Dates as ISO 8601 in UTC: <code>"2026-12-03T09:30:00Z"</code>.</li><li>IDs as opaque strings (UUIDs), never sequential numbers that reveal volume or invite guessing.</li><li>Money as integer minor units plus currency: <code>{ "amount": 125000, "currency": "INR" }</code>.</li><li>Enums as stable lowercase strings; adding values is safe, renaming isn't.</li><li>Booleans named as questions: <code>isActive</code>, <code>hasAttachments</code>.</li></ul>` },
{ after: 'errors', id: 'problem-details', t: 'Problem Details (RFC 9457)',
  b: `<p>A standard error format with media type <code>application/problem+json</code>: <code>type</code>, <code>title</code>, <code>status</code>, <code>detail</code>, <code>instance</code>, plus your own fields like <code>code</code> and field errors.</p>`,
  ex: { l: 'json', c: `
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json

{
  "type": "https://docs.example.com/errors/validation",
  "title": "Your request has invalid fields",
  "status": 422,
  "code": "VALIDATION_FAILED",
  "errors": [{ "field": "name", "message": "Must be 40 characters or fewer" }],
  "instance": "/custom-lists"
}` } },
{ after: 'methods-deep', id: 'patch-formats', t: 'PATCH Formats and Partial Updates',
  b: `<ul><li><b>JSON Merge Patch</b> (<code>application/merge-patch+json</code>): send the fields to change; <code>null</code> deletes a field. Simple; can't express array edits.</li><li><b>JSON Patch</b> (<code>application/json-patch+json</code>): a list of operations (<code>add</code>, <code>remove</code>, <code>replace</code>, <code>move</code>, <code>test</code>) for precise edits.</li><li>Decide whether <code>null</code> means "clear" or "ignore" and document it.</li></ul>`,
  ex: { l: 'json', c: `
// Merge Patch
{ "name": "VIP", "description": null }

// JSON Patch
[
  { "op": "test", "path": "/version", "value": 7 },
  { "op": "replace", "path": "/name", "value": "VIP" },
  { "op": "add", "path": "/tags/-", "value": "priority" }
]` } },
{ after: 'idempotency', id: 'bulk', t: 'Bulk and Batch Operations',
  b: `<ul><li>Offer bulk endpoints when clients would otherwise make hundreds of calls: <code>POST /tasks/bulk-complete</code> with up to N ids.</li><li>Cap the batch size; process in a transaction or report per-item results.</li><li>Return <b>207 Multi-Status</b> style results (or 200 with per-item status) when some items fail.</li><li>For very large batches, accept a job (202) and process in the background.</li></ul>`,
  ex: { l: 'json', c: `
POST /tasks/bulk-complete
{ "ids": ["t1", "t2", "t3"] }

200 OK
{ "results": [
  { "id": "t1", "status": "completed" },
  { "id": "t2", "status": "failed", "code": "TASK_LOCKED" },
  { "id": "t3", "status": "completed" } ] }` } },
{ after: 'auth-apis', id: 'cors', t: 'CORS and Preflight Requests',
  b: `<ul><li>Browsers send an <b>OPTIONS preflight</b> before "non-simple" cross-origin requests (JSON bodies, custom headers, PUT/DELETE).</li><li>The server answers with <code>Access-Control-Allow-Origin</code>, <code>-Methods</code>, <code>-Headers</code>, <code>-Credentials</code>, <code>-Max-Age</code>.</li><li>With cookies (<code>credentials</code>), the origin must be exact, never <code>*</code>.</li><li>Same-origin setups (frontend and API behind one domain, for example the API at <code>/api</code>) avoid CORS entirely.</li><li>CORS protects users' browsers; it is not authentication for your API.</li></ul>` },
{ id: 'api-security', t: 'OWASP API Security Top Risks',
  b: `<div class="tw"><table><tr><th>Risk</th><th>Example</th><th>Defence</th></tr>
<tr><td>Broken object-level authorisation (BOLA)</td><td>GET /cases/1043 returns another tenant's case</td><td>Check ownership/tenant on every object access</td></tr>
<tr><td>Broken authentication</td><td>Long-lived tokens, no rate limit on login</td><td>Short tokens, MFA, throttling</td></tr>
<tr><td>Broken property-level authorisation</td><td>Client sets <code>role: "admin"</code> in a PATCH</td><td>DTO whitelists, serialization groups</td></tr>
<tr><td>Unrestricted resource consumption</td><td><code>?limit=1000000</code></td><td>Caps, rate limits, timeouts</td></tr>
<tr><td>Broken function-level authorisation</td><td>User calls an admin endpoint</td><td>Permission checks on every route</td></tr>
<tr><td>Server-side request forgery</td><td>Webhook URL pointing at internal services</td><td>Allow-lists, block private IPs</td></tr>
<tr><td>Improper inventory</td><td>Old <code>/v1</code> still live without fixes</td><td>Track and retire versions</td></tr>
<tr><td>Unsafe consumption of other APIs</td><td>Trusting partner responses blindly</td><td>Validate external data too</td></tr></table></div>` },
{ after: 'versioning', id: 'deprecation', t: 'Deprecation and Sunsetting',
  b: `<ul><li>Announce early, with a date and a migration guide.</li><li>Send <code>Deprecation</code> and <code>Sunset: &lt;date&gt;</code> response headers and a <code>Link</code> to docs.</li><li>Log which clients still call deprecated endpoints and contact them.</li><li>Remove only after usage is zero (or the date has passed with notice).</li></ul>` },
{ id: 'sdks', t: 'SDKs and Developer Experience',
  b: `<ul><li>Generate typed clients from OpenAPI (openapi-generator, orval, openapi-typescript) so frontends never hand-write request types.</li><li>Publish examples, a changelog and a sandbox.</li><li>Return helpful errors with a <code>code</code> and a docs link.</li><li>Consistent pagination, filtering and errors across every endpoint matter more than any single clever design.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'API Design Concept Checklist',
  b: checklist('api', [
    ['Basics', [['Resources and URLs', 'resources', 'Resources'], ['Naming, dates, ids, money, enums', 'conventions', 'Conventions'], ['PUT vs PATCH, status codes', 'methods-deep', 'Methods & Status'], ['Merge Patch vs JSON Patch', 'patch-formats', 'PATCH Formats'], ['Pagination', 'paging', 'Pagination'], ['Filtering, sorting, fields', 'filtering', 'Filtering']]],
    ['Intermediate', [['Error responses', 'errors', 'Errors'], ['Problem Details (RFC 9457)', 'problem-details', 'Problem Details'], ['Authenticating APIs', 'auth-apis', 'Auth'], ['CORS and preflight', 'cors', 'CORS'], ['Rate limiting', 'rate-limits', 'Rate Limits'], ['HTTP caching, ETag, optimistic concurrency', 'caching', 'Caching'], ['Idempotency', 'idempotency', 'Idempotency']]],
    ['Advanced', [['Bulk operations', 'bulk', 'Bulk'], ['Long-running operations', 'async-ops', 'Async Operations'], ['Webhooks', 'webhooks', 'Webhooks'], ['OWASP API risks', 'api-security', 'API Security'], ['Compatibility and versioning', 'versioning', 'Versioning'], ['Deprecation and sunset', 'deprecation', 'Deprecation'], ['OpenAPI', 'openapi', 'OpenAPI'], ['SDKs and developer experience', 'sdks', 'SDKs'], ['GraphQL and gRPC', 'graphql-grpc', 'GraphQL & gRPC']]]
  ]) }
]);

/* ================================ SQL ================================ */
D.sql = (D.sql || []).concat([
{ after: 'joins', id: 'joins-advanced', t: 'Advanced Joins: Self, Semi, Anti, LATERAL',
  b: `<ul><li><b>Self join</b>: join a table to itself (employee → manager).</li><li><b>Semi join</b> (<code>EXISTS</code>): rows that have a match, without duplicating.</li><li><b>Anti join</b> (<code>NOT EXISTS</code> or <code>LEFT JOIN … WHERE x IS NULL</code>): rows with no match. Avoid <code>NOT IN</code> with NULLs.</li><li><b>LATERAL</b>: a subquery per row that can reference the outer row (top 3 tasks per list).</li><li><code>FULL OUTER JOIN</code> and <code>CROSS JOIN</code> exist; use deliberately.</li></ul>`,
  ex: { l: 'sql', c: `
WITH list(id, name) AS (VALUES (1, 'VIP'), (2, 'Claims'), (3, 'Empty')),
     task(id, list_id, title, created) AS (VALUES
       (1, 1, 'Call A', 1), (2, 1, 'Call B', 2), (3, 1, 'Call C', 3), (4, 1, 'Call D', 4), (5, 2, 'Review', 1))
SELECT l.name, t.title
FROM list l
CROSS JOIN LATERAL (
  SELECT title FROM task WHERE task.list_id = l.id ORDER BY created DESC LIMIT 2
) t;                                    -- latest 2 tasks per list

-- lists with no tasks (anti join):
-- SELECT l.* FROM list l WHERE NOT EXISTS (SELECT 1 FROM task t WHERE t.list_id = l.id);` } },
{ id: 'set-ops', t: 'UNION, INTERSECT, EXCEPT and DISTINCT',
  b: `<ul><li><code>UNION</code> removes duplicates (slower); <code>UNION ALL</code> keeps them.</li><li><code>INTERSECT</code>: in both; <code>EXCEPT</code>: in the first but not the second.</li><li><code>DISTINCT</code> removes duplicate rows; Postgres <code>DISTINCT ON (col)</code> keeps the first row per group (with ORDER BY).</li></ul>`,
  ex: { l: 'sql', c: `
WITH a(email) AS (VALUES ('asha@x.com'), ('ravi@x.com')),
     b(email) AS (VALUES ('ravi@x.com'), ('meera@x.com'))
SELECT email, 'only in a' AS where_found FROM (SELECT email FROM a EXCEPT SELECT email FROM b) x
UNION ALL
SELECT email, 'in both' FROM (SELECT email FROM a INTERSECT SELECT email FROM b) y;` } },
{ after: 'subqueries', id: 'recursive', t: 'Recursive CTEs: Trees and Hierarchies',
  b: `<p><code>WITH RECURSIVE</code> walks hierarchies stored as parent ids: folders, org charts, comment threads, process step graphs.</p>`,
  ex: { l: 'sql', c: `
WITH RECURSIVE folder(id, parent_id, name) AS (VALUES
    (1, NULL, 'my-app'), (2, 1, 'apps'), (3, 1, 'libs'), (4, 2, 'web'), (5, 3, 'auth')),
  tree AS (
    SELECT id, name, 0 AS depth, name::text AS path FROM folder WHERE parent_id IS NULL
    UNION ALL
    SELECT f.id, f.name, t.depth + 1, t.path || ' / ' || f.name
    FROM folder f JOIN tree t ON f.parent_id = t.id
  )
SELECT repeat('  ', depth) || name AS outline, path FROM tree ORDER BY path;` } },
{ after: 'group', id: 'aggregates-advanced', t: 'Advanced Aggregation: FILTER, ROLLUP, string_agg',
  b: `<ul><li><code>count(*) FILTER (WHERE status = 'open')</code>: conditional counts in one pass (a pivot).</li><li><code>string_agg(name, ', ')</code>, <code>array_agg</code>, <code>json_agg</code>: collapse rows into one value.</li><li><code>GROUPING SETS</code> / <code>ROLLUP</code>: subtotals and grand totals in one query.</li><li><code>percentile_cont(0.95) WITHIN GROUP (ORDER BY ms)</code>: p95.</li></ul>`,
  ex: { l: 'sql', c: `
WITH task(owner, status, minutes) AS (VALUES
  ('Asha', 'open', 30), ('Asha', 'done', 45), ('Ravi', 'open', 10), ('Ravi', 'open', 90), ('Ravi', 'done', 20))
SELECT COALESCE(owner, 'TOTAL') AS owner,
       count(*) FILTER (WHERE status = 'open') AS open,
       count(*) FILTER (WHERE status = 'done') AS done,
       percentile_cont(0.5) WITHIN GROUP (ORDER BY minutes) AS median_minutes
FROM task
GROUP BY ROLLUP (owner)
ORDER BY owner NULLS LAST;` } },
{ after: 'types-null', id: 'functions-dates', t: 'Text, Date and Time Functions',
  b: `<ul><li>Text: <code>lower</code>, <code>trim</code>, <code>concat</code>/<code>||</code>, <code>substring</code>, <code>split_part</code>, <code>regexp_replace</code>, <code>ILIKE</code> (case-insensitive).</li><li>Dates: <code>now()</code>, <code>date_trunc('week', ts)</code>, <code>ts + interval '3 days'</code>, <code>age()</code>, <code>extract(dow from ts)</code>.</li><li>Time zones: store <code>timestamptz</code>, convert for display with <code>AT TIME ZONE 'Asia/Kolkata'</code>.</li><li><code>generate_series</code> builds calendars to fill gaps (days with zero tasks still appear).</li><li><code>NULLS FIRST/LAST</code> controls sort position of NULLs.</li></ul>`,
  ex: { l: 'sql', c: `
WITH done(day) AS (VALUES (date '2026-12-01'), (date '2026-12-01'), (date '2026-12-03'))
SELECT d::date AS day, count(done.day) AS completed
FROM generate_series(date '2026-12-01', date '2026-12-04', interval '1 day') d
LEFT JOIN done ON done.day = d::date
GROUP BY d ORDER BY d;` } },
{ after: 'indexes', id: 'keyset', t: 'Keyset Pagination in SQL',
  b: `<p><code>OFFSET 100000</code> reads and throws away 100,000 rows. <b>Keyset</b> pagination remembers the last row and continues after it, using an index: fast at any depth.</p>`,
  ex: { l: 'sql', c: `
-- first page
SELECT id, created_at, title FROM task
WHERE tenant_id = $1
ORDER BY created_at DESC, id DESC
LIMIT 20;

-- next page: pass the last row's (created_at, id)
SELECT id, created_at, title FROM task
WHERE tenant_id = $1 AND (created_at, id) < ($2, $3)
ORDER BY created_at DESC, id DESC
LIMIT 20;

-- supporting index
CREATE INDEX IF NOT EXISTS task_tenant_created_id ON task (tenant_id, created_at DESC, id DESC);` } },
{ after: 'views', id: 'procedures', t: 'Functions, Procedures, Triggers and Generated Columns',
  b: `<ul><li><b>Functions</b> (<code>CREATE FUNCTION</code>) return values; <b>procedures</b> (<code>CALL</code>) can manage transactions.</li><li><b>Triggers</b> run automatically on insert/update/delete: audit columns, <code>updated_at</code>, denormalised counters.</li><li><b>Generated columns</b> compute a value from other columns and keep it in sync.</li><li>Keep business rules in the application where they're testable and visible; use triggers for small, universal data rules.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE TEMP TABLE task (
  id serial PRIMARY KEY,
  title text NOT NULL,
  title_lower text GENERATED ALWAYS AS (lower(title)) STORED,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION pg_temp.touch() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at := now(); RETURN NEW; END $$;

CREATE TRIGGER task_touch BEFORE UPDATE ON task FOR EACH ROW EXECUTE FUNCTION pg_temp.touch();

INSERT INTO task (title) VALUES ('Review Claim');
UPDATE task SET title = 'Review CLAIM 1042';
SELECT title, title_lower, updated_at > now() - interval '1 minute' AS touched FROM task;` } },
{ after: 'design', id: 'normalisation', t: 'Normal Forms and Keys',
  b: `<ul><li><b>1NF</b>: one value per cell (no comma-separated lists; use a child table or an array deliberately).</li><li><b>2NF</b>: every column depends on the whole key (matters for composite keys).</li><li><b>3NF</b>: no column depends on another non-key column (customer city lives with the customer, not on every order).</li><li><b>Surrogate keys</b> (uuid/identity) vs <b>natural keys</b> (email, code): use surrogate primary keys plus unique constraints on natural ones.</li><li>Denormalise on purpose for read performance, and document how it stays in sync.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'SQL Concept Checklist',
  b: checklist('sql', [
    ['Basics', [['Tables, rows, columns', 'intro', 'Introduction'], ['Types and NULL', 'types-null', 'Types & NULL'], ['Text, date and time functions', 'functions-dates', 'Functions & Dates'], ['SELECT, WHERE, ORDER BY, LIMIT', 'select', 'SELECT'], ['INSERT, UPDATE, DELETE, upsert', 'write', 'Writes'], ['JOINs', 'joins', 'JOINs']]],
    ['Intermediate', [['Self, semi, anti and LATERAL joins', 'joins-advanced', 'Advanced Joins'], ['UNION, INTERSECT, EXCEPT, DISTINCT ON', 'set-ops', 'Set Operations'], ['GROUP BY and aggregates', 'group', 'Aggregates'], ['FILTER, ROLLUP, string_agg, percentiles', 'aggregates-advanced', 'Advanced Aggregates'], ['Subqueries, CTEs, EXISTS, CASE', 'subqueries', 'Subqueries'], ['Recursive CTEs', 'recursive', 'Recursive'], ['Window functions', 'window', 'Window Functions'], ['Indexes', 'indexes', 'Indexes'], ['Keyset pagination', 'keyset', 'Keyset Pagination']]],
    ['Advanced', [['Views and materialized views', 'views', 'Views'], ['Functions, procedures, triggers, generated columns', 'procedures', 'Procedures & Triggers'], ['Schema design', 'design', 'Design'], ['Normal forms and keys', 'normalisation', 'Normalisation'], ['Transactions', 'transactions', 'Transactions'], ['Isolation levels, locking, deadlocks', 'isolation', 'Isolation']]]
  ]) }
]);

/* ================================ POSTGRES ================================ */
D.postgres = (D.postgres || []).concat([
{ after: 'jsonb', id: 'types-advanced', t: 'Identity, Enums, Domains, Arrays and Ranges',
  b: `<ul><li><code>GENERATED ALWAYS AS IDENTITY</code>: modern auto-increment (instead of <code>serial</code>).</li><li><b>UUIDv7</b> ids are time-ordered: friendlier to B-tree indexes than random v4.</li><li><code>CREATE TYPE … AS ENUM</code>: compact, but adding values needs a migration; a text column with a CHECK is more flexible.</li><li><b>Domains</b>: a type with built-in rules (<code>email</code>).</li><li><b>Arrays</b> (<code>text[]</code>) with GIN indexes for tags; <b>range types</b> (<code>tstzrange</code>) with exclusion constraints prevent overlapping bookings.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE EXTENSION IF NOT EXISTS btree_gist;     -- needed for the exclusion constraint below
CREATE TEMP TABLE booking (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  during tstzrange NOT NULL,
  EXCLUDE USING gist (room WITH =, during WITH &&)
);
INSERT INTO booking (room, tags, during) VALUES ('A', '{vip}', '[2026-12-03 10:00, 2026-12-03 11:00)');
SELECT id, room, 'vip' = ANY(tags) AS is_vip FROM booking;` } },
{ after: 'constraints', id: 'upsert-deep', t: 'ON CONFLICT, RETURNING and Sequences',
  b: `<ul><li><code>INSERT … ON CONFLICT (key) DO UPDATE SET col = EXCLUDED.col</code>: upsert; <code>DO NOTHING</code> to skip.</li><li><code>RETURNING *</code> gets the written row (including generated ids) without a second query.</li><li>The conflict target must match a unique index or constraint.</li><li>Sequences can have gaps (rolled-back inserts consume numbers): never use ids as "how many rows exist".</li><li><code>UPDATE … FROM</code> and <code>DELETE … USING</code> join other tables in writes.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE TEMP TABLE counter (name text PRIMARY KEY, value int NOT NULL);
INSERT INTO counter VALUES ('views', 1)
ON CONFLICT (name) DO UPDATE SET value = counter.value + EXCLUDED.value
RETURNING name, value;
INSERT INTO counter VALUES ('views', 1)
ON CONFLICT (name) DO UPDATE SET value = counter.value + EXCLUDED.value
RETURNING name, value;` } },
{ after: 'explain', id: 'monitoring', t: 'Monitoring: pg_stat_activity, pg_stat_statements, Locks',
  b: `<ul><li><code>pg_stat_activity</code>: who is connected, what each session is running, and for how long (find stuck queries and idle-in-transaction sessions).</li><li><code>pg_stat_statements</code> (extension): the slowest and most frequent queries overall.</li><li><code>pg_locks</code> joined with activity: who blocks whom.</li><li><code>pg_cancel_backend(pid)</code> stops a query; <code>pg_terminate_backend(pid)</code> ends the session.</li><li><code>pg_stat_user_tables</code>: sequential scans, dead rows, last autovacuum.</li></ul>`,
  ex: { l: 'sql', c: `
-- long-running queries
SELECT pid, now() - query_start AS running_for, state, left(query, 80) AS query
FROM pg_stat_activity
WHERE state <> 'idle' AND pid <> pg_backend_pid()
ORDER BY running_for DESC;

-- who is blocking whom
SELECT blocked.pid AS blocked_pid, blocking.pid AS blocking_pid, left(blocking.query, 60) AS blocking_query
FROM pg_stat_activity blocked
JOIN pg_stat_activity blocking ON blocking.pid = ANY(pg_blocking_pids(blocked.pid));` } },
{ id: 'tuning', t: 'Settings, Timeouts and Tuning',
  b: `<ul><li><code>shared_buffers</code> (~25% of RAM), <code>effective_cache_size</code>, <code>work_mem</code> (per sort/hash, per query: multiply by connections!), <code>maintenance_work_mem</code>.</li><li><code>max_connections</code>: keep modest and use a pooler.</li><li><b>Timeouts</b>: <code>statement_timeout</code> (kill slow queries), <code>lock_timeout</code> (give up waiting for locks), <code>idle_in_transaction_session_timeout</code> (kill forgotten open transactions).</li><li>Set timeouts per role or per transaction (<code>SET LOCAL</code>) for the app user.</li><li>Managed services expose these as server parameters.</li></ul>`,
  ex: { l: 'sql', c: `
ALTER ROLE app_user SET statement_timeout = '15s';
ALTER ROLE app_user SET idle_in_transaction_session_timeout = '60s';
BEGIN;
SET LOCAL statement_timeout = '2min';   -- just for this heavy report
-- … report query …
COMMIT;` } },
{ after: 'scale', id: 'pooling', t: 'Connection Pooling with PgBouncer',
  b: `<ul><li>Each Postgres connection is a process using memory; thousands of idle connections hurt.</li><li><b>PgBouncer</b> sits in front and multiplexes many client connections onto few server connections.</li><li><b>Session</b> mode: one server connection per client session (safe, least saving). <b>Transaction</b> mode: server connection only during a transaction (big saving; session features like <code>SET</code>, advisory session locks, LISTEN and some prepared statements behave differently).</li><li>Size: app pool size × pods should fit what PgBouncer and Postgres can handle.</li></ul>` },
{ id: 'advisory-notify', t: 'Advisory Locks, LISTEN/NOTIFY and SKIP LOCKED Queues',
  b: `<ul><li><b>Advisory locks</b> (<code>pg_try_advisory_xact_lock(key)</code>): application-defined locks, e.g. "only one instance runs this job".</li><li><b>LISTEN/NOTIFY</b>: lightweight pub/sub inside Postgres (cache invalidation signals); messages are lost if nobody listens.</li><li><b>Job queue in a table</b> with <code>FOR UPDATE SKIP LOCKED</code>: workers claim different rows without blocking.</li></ul>`,
  ex: { l: 'sql', c: `
SELECT pg_try_advisory_xact_lock(hashtext('nightly-cleanup')) AS got_lock;   -- true for exactly one session

NOTIFY task_changed, '{"id":"7","tenant":"org-a"}';                          -- listeners: LISTEN task_changed;` } },
{ id: 'partitioning', t: 'Declarative Partitioning',
  b: `<ul><li><code>PARTITION BY RANGE (created_at)</code> (time), <code>LIST (tenant_id)</code> (categories), or <code>HASH (id)</code> (spread evenly).</li><li>Queries that filter on the partition key read only matching partitions (<b>partition pruning</b>).</li><li>Dropping an old partition is instant retention; detach it first to archive.</li><li>Create future partitions ahead of time (a job or extension like pg_partman); have a DEFAULT partition as a safety net.</li><li>Unique constraints must include the partition key.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE TEMP TABLE audit (id bigint, tenant text, at timestamptz NOT NULL, action text) PARTITION BY RANGE (at);
CREATE TEMP TABLE audit_2026_11 PARTITION OF audit FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
CREATE TEMP TABLE audit_2026_12 PARTITION OF audit FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');
INSERT INTO audit VALUES (1, 'org-a', '2026-12-03', 'list.created');
EXPLAIN (COSTS OFF) SELECT * FROM audit WHERE at >= '2026-12-01';   -- scans only audit_2026_12` } },
{ after: 'backups-replication', id: 'logical-replication', t: 'Logical Replication and Change Data Capture',
  b: `<ul><li><b>Physical (streaming) replication</b> copies the whole server byte for byte: standbys and read replicas.</li><li><b>Logical replication</b> publishes row changes for chosen tables (<code>CREATE PUBLICATION</code> / <code>SUBSCRIPTION</code>): zero-downtime upgrades, partial copies.</li><li><b>Change data capture</b> tools (Debezium) read the logical stream and send every change to Kafka or a warehouse.</li><li>Logical replication slots hold WAL until consumed: a stopped consumer can fill the disk; monitor slot lag.</li></ul>` },
{ after: '$end', id: 'checklist', t: 'PostgreSQL Concept Checklist',
  b: checklist('postgres', [
    ['Basics', [['psql and databases', 'intro', 'Introduction'], ['Databases, schemas, roles, grants', 'roles', 'Roles'], ['uuid, timestamptz, jsonb, numeric', 'types', 'Types'], ['JSONB in depth', 'jsonb', 'JSONB'], ['Identity, UUIDv7, enums, domains, arrays, ranges', 'types-advanced', 'Advanced Types'], ['Keys and constraints', 'constraints', 'Constraints'], ['ON CONFLICT, RETURNING, sequences', 'upsert-deep', 'Upsert']]],
    ['Intermediate', [['Index types and strategy', 'index-types', 'Index Types'], ['Migrations', 'migrations', 'Migrations'], ['Zero-downtime migrations and locks', 'safe-migrations', 'Safe Migrations'], ['Reading query plans', 'explain', 'EXPLAIN'], ['Monitoring views and blocking', 'monitoring', 'Monitoring'], ['MVCC, VACUUM, bloat', 'mvcc', 'MVCC']]],
    ['Advanced', [['Settings and timeouts', 'tuning', 'Tuning'], ['Partitioning and pools', 'scale', 'Scale'], ['PgBouncer', 'pooling', 'Pooling'], ['Advisory locks, LISTEN/NOTIFY, SKIP LOCKED', 'advisory-notify', 'Advisory & Notify'], ['Declarative partitioning', 'partitioning', 'Partitioning'], ['Backups, PITR, replication', 'backups-replication', 'Backups'], ['Logical replication and CDC', 'logical-replication', 'Logical Replication'], ['Full-text search and extensions', 'fts-extensions', 'FTS & Extensions']]]
  ]) }
]);

/* ================================ TYPEORM ================================ */
D.typeorm = (D.typeorm || []).concat([
{ after: 'entities', id: 'datasource', t: 'DataSource Configuration',
  b: `<ul><li>A <b>DataSource</b> holds connection settings, entities, migrations, logging and pool options.</li><li><code>autoLoadEntities</code> in Nest picks up entities registered with <code>forFeature</code>.</li><li><code>synchronize: false</code> in every shared environment; use migrations.</li><li><code>logging: ['error', 'warn', 'query']</code> locally to see generated SQL; <code>maxQueryExecutionTime</code> logs slow queries.</li><li><code>extra</code> passes pool options to the pg driver (<code>max</code>, <code>idleTimeoutMillis</code>, <code>application_name</code>).</li><li>Several DataSources can coexist (a primary and a read replica, or per-tenant databases).</li></ul>`,
  ex: { l: 'ts', c: `
TypeOrmModule.forRootAsync({
  inject: [DbSettings],
  useFactory: (s: DbSettings) => ({
    type: 'postgres',
    host: s.host, port: s.port, username: s.user, password: s.password, database: s.name,
    autoLoadEntities: true,
    synchronize: false,
    logging: ['error', 'warn'],
    maxQueryExecutionTime: 1000,
    extra: { max: 10, idleTimeoutMillis: 30_000, application_name: 'tasks-api' },
  }),
})` } },
{ id: 'columns', t: 'Column Options, Indexes and Transformers',
  b: `<ul><li><code>@Column({ type: 'jsonb', nullable: true, default: () =&gt; "'{}'" })</code>.</li><li><code>@Column({ type: 'enum', enum: Status })</code> or a text column with a check.</li><li><code>@Index(['tenantId', 'createdAt'])</code>, <code>@Unique(['tenantId', 'name'])</code> on the entity.</li><li><b>Transformers</b> convert values in and out (numeric strings → numbers, encrypted fields).</li><li><code>@VersionColumn</code>, <code>@CreateDateColumn</code>, <code>@UpdateDateColumn</code>, <code>@DeleteDateColumn</code>.</li><li><code>select: false</code> hides a column (password hash) unless explicitly selected.</li></ul>`,
  ex: { l: 'ts', c: `
const numeric = { to: (v?: number) => v, from: (v?: string | null) => (v == null ? null : Number(v)) };

@Entity('prj_invoice')
@Index(['tenantId', 'createdAt'])
@Unique(['tenantId', 'number'])
export class Invoice {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() tenantId!: string;
  @Column() number!: string;
  @Column({ type: 'numeric', precision: 12, scale: 2, transformer: numeric }) total!: number;
  @Column({ type: 'jsonb', default: () => "'{}'" }) meta!: Record<string, unknown>;
  @Column({ select: false, nullable: true }) internalNote!: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
}` } },
{ after: 'repository', id: 'find-options', t: 'Find Options and Operators',
  b: `<ul><li><code>where</code> with operators: <code>In</code>, <code>Not</code>, <code>IsNull</code>, <code>ILike</code>, <code>Between</code>, <code>MoreThan</code>, <code>LessThanOrEqual</code>, <code>Raw</code>.</li><li>An array in <code>where</code> means OR.</li><li><code>select</code>, <code>order</code>, <code>relations</code>, <code>skip</code>/<code>take</code>, <code>withDeleted</code>.</li><li><code>findAndCount</code> for page + total; <code>findOneBy</code>, <code>existsBy</code>, <code>countBy</code>.</li><li><code>update</code>/<code>delete</code> by criteria run one SQL statement (no entity loading, no listeners).</li></ul>`,
  ex: { l: 'ts', c: `
const [rows, total] = await repo.findAndCount({
  select: { id: true, title: true, createdAt: true },
  where: [
    { tenantId, status: In(['open', 'assigned']), title: ILike('%claim%') },
    { tenantId, dueAt: LessThan(new Date()), status: Not('done') },   // OR overdue
  ],
  order: { createdAt: 'DESC' },
  skip: 0,
  take: 20,
});

await repo.update({ tenantId, status: 'open', ownerId: IsNull() }, { ownerId: userId });` } },
{ after: 'relations', id: 'cascades-inheritance', t: 'Cascades, Eager/Lazy, Embedded and Inheritance',
  b: `<ul><li><code>cascade: ['insert', 'update']</code> saves children with the parent; <code>orphanedRowAction: 'delete'</code> removes children dropped from the array.</li><li><code>onDelete: 'CASCADE'</code> is a database rule; <code>cascade</code> is an ORM behaviour. Know which you rely on.</li><li><code>eager: true</code> always loads a relation; lazy relations (<code>Promise&lt;T&gt;</code>) load on access (hidden N+1).</li><li><b>Embedded entities</b> (<code>@Column(() =&gt; Address)</code>) group columns without a separate table.</li><li><b>Inheritance</b>: single-table (<code>@TableInheritance</code> + <code>@ChildEntity</code>) or concrete table per class.</li></ul>` },
{ after: 'querybuilder', id: 'raw-results', t: 'Raw Results, Subqueries and Streaming',
  b: `<ul><li><code>getMany()</code> returns entities; <code>getRawMany()</code> returns plain rows (needed for aggregates and computed columns).</li><li><code>getManyAndCount()</code> for pagination.</li><li>Subqueries: <code>.where(qb =&gt; 'id IN ' + qb.subQuery()…getQuery())</code>.</li><li><code>.stream()</code> reads huge result sets row by row (exports) without loading everything.</li><li><code>.setLock('pessimistic_write')</code>, <code>.useTransaction</code>, <code>.setParameter</code>.</li></ul>`,
  ex: { l: 'ts', c: `
const stats = await repo.createQueryBuilder('t')
  .select('t.ownerId', 'ownerId')
  .addSelect('count(*) FILTER (WHERE t.status = :open)', 'open')
  .addSelect('count(*)', 'total')
  .where('t.tenantId = :tenantId', { tenantId })
  .setParameter('open', 'open')
  .groupBy('t.ownerId')
  .getRawMany<{ ownerId: string; open: string; total: string }>();   // counts come back as strings` } },
{ after: 'transactions', id: 'query-runner', t: 'QueryRunner and Manual Transactions',
  b: `<p>A <b>QueryRunner</b> owns one connection. Use it when you need explicit control: savepoints, setting <code>SET LOCAL</code> values (tenant for RLS), or mixing raw SQL and repositories in one transaction.</p>`,
  ex: { l: 'ts', c: `
const qr = dataSource.createQueryRunner();
await qr.connect();
await qr.startTransaction();
try {
  await qr.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);   // for RLS policies
  await qr.manager.save(CustomList, { name, tenantId });
  await qr.commitTransaction();
} catch (err) {
  await qr.rollbackTransaction();
  throw err;
} finally {
  await qr.release();                          // always release, or the pool runs dry
}` } },
{ after: 'soft-delete', id: 'upsert-bulk', t: 'Upserts and Bulk Writes',
  b: `<ul><li><code>repo.upsert(rows, ['tenantId', 'key'])</code> → <code>INSERT … ON CONFLICT DO UPDATE</code>.</li><li><code>repo.insert(arrayOfRows)</code> writes many rows in one statement (no listeners, faster than <code>save</code>).</li><li><code>save()</code> on arrays runs a select per entity to decide insert vs update: slow for big batches.</li><li>Chunk very large inserts (e.g. 1,000 rows per statement) to stay under parameter limits.</li></ul>` },
{ id: 'listeners', t: 'Entity Listeners and Subscribers',
  b: `<ul><li>Decorators on the entity: <code>@BeforeInsert</code>, <code>@BeforeUpdate</code>, <code>@AfterLoad</code>.</li><li><b>Subscribers</b> (<code>EntitySubscriberInterface</code>) react to any entity's events in one place (audit fields).</li><li>Listeners only run for <code>save</code>/<code>remove</code> on entities, not for <code>update()</code>, <code>delete()</code>, <code>insert()</code> or raw queries.</li><li>Don't publish external events from <code>afterInsert</code> inside a transaction that may still roll back; use after-commit hooks or an outbox.</li></ul>` },
{ after: 'migrations', id: 'alternatives', t: 'Other Data Access Tools: Prisma, Drizzle, Kysely, Knex',
  b: `<div class="tw"><table><tr><th>Tool</th><th>Style</th><th>Notes</th></tr>
<tr><td>TypeORM</td><td>Decorator entities, repositories, query builder</td><td>Mature, Nest-friendly</td></tr>
<tr><td>Prisma</td><td>Schema file, generated typed client</td><td>Great DX and migrations; its own query engine</td></tr>
<tr><td>Drizzle</td><td>TypeScript schema, SQL-like typed queries</td><td>Thin, close to SQL</td></tr>
<tr><td>Kysely</td><td>Type-safe SQL query builder</td><td>No ORM features, full SQL control</td></tr>
<tr><td>Knex</td><td>Untyped query builder + migrations</td><td>Older, widely used</td></tr>
<tr><td>Raw <code>pg</code></td><td>Plain SQL with parameters</td><td>Maximum control, more code</td></tr></table></div>` },
{ after: '$end', id: 'checklist', t: 'TypeORM Concept Checklist',
  b: checklist('typeorm', [
    ['Basics', [['Entities', 'entities', 'Entities'], ['DataSource configuration', 'datasource', 'DataSource'], ['Column options, indexes, transformers', 'columns', 'Columns'], ['Repositories', 'repository', 'Repository'], ['Find options and operators', 'find-options', 'Find Options']]],
    ['Intermediate', [['Relations', 'relations', 'Relations'], ['Cascades, eager/lazy, embedded, inheritance', 'cascades-inheritance', 'Cascades & Inheritance'], ['Query builder and raw SQL', 'querybuilder', 'Query Builder'], ['Raw results, subqueries, streaming', 'raw-results', 'Raw Results'], ['Query performance', 'performance', 'Performance'], ['Transactions', 'transactions', 'Transactions'], ['QueryRunner', 'query-runner', 'QueryRunner']]],
    ['Advanced', [['Optimistic and pessimistic locking', 'locking', 'Locking'], ['Soft deletes', 'soft-delete', 'Soft Delete'], ['Upserts and bulk writes', 'upsert-bulk', 'Upsert & Bulk'], ['Listeners and subscribers', 'listeners', 'Listeners'], ['Migrations with an ORM', 'migrations', 'Migrations'], ['Prisma, Drizzle, Kysely, Knex', 'alternatives', 'Alternatives']]]
  ]) }
]);

})(window.SCHOOL_DEEP);

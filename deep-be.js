(function (D) {

/* ======================= NODE.JS ======================= */
D.node = [
{ after: 'packages', id: 'modules', t: 'CommonJS vs ES Modules',
  b: `<ul><li><b>CommonJS</b> (older): <code>const x = require('x')</code>, <code>module.exports = …</code>.</li><li><b>ES Modules</b> (modern standard): <code>import x from 'x'</code>, <code>export …</code>. Enabled by <code>"type": "module"</code> in package.json or <code>.mjs</code> files.</li><li>Mixing them causes errors like "require is not defined in ES module scope". Pick one per package.</li><li>TypeScript compiles to either, depending on <code>module</code> in tsconfig.</li></ul>` },
{ after: 'http-server', id: 'fs-path', t: 'Files and Paths: fs and path',
  b: `<ul><li><code>fs/promises</code>: <code>readFile</code>, <code>writeFile</code>, <code>readdir</code>, <code>mkdir({ recursive: true })</code>, <code>rm</code>.</li><li>Avoid the <code>…Sync</code> versions on request paths: they block the event loop.</li><li><code>path.join</code>, <code>path.resolve</code>, <code>path.extname</code> build paths safely on any OS.</li><li>Never join a user-provided name into a path without checking it: <code>../../etc/passwd</code> is a classic attack.</li></ul>`,
  ex: { l: 'js', c: `
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const dir = path.join(process.cwd(), 'exports');
await mkdir(dir, { recursive: true });
await writeFile(path.join(dir, 'tasks.json'), JSON.stringify([{ id: 1 }]));
const text = await readFile(path.join(dir, 'tasks.json'), 'utf8');
console.log(JSON.parse(text));` } },
{ id: 'streams', t: 'Streams and Buffers',
  b: `<p>A <b>stream</b> processes data piece by piece instead of loading it all into memory. Essential for big files, uploads and exports.</p>
<ul><li>Readable (source), Writable (destination), Transform (changes data in between).</li><li>Use <code>pipeline()</code>: it handles errors and closes everything.</li><li>A <b>Buffer</b> is raw bytes (files, images, network data).</li><li><b>Backpressure</b>: streams slow the source down when the destination is busy.</li></ul>`,
  ex: { l: 'js', c: `
import { createReadStream, createWriteStream } from 'node:fs';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';

// compress a 2 GB log file using a few MB of memory
await pipeline(
  createReadStream('audit.log'),
  createGzip(),
  createWriteStream('audit.log.gz'),
);` } },
{ id: 'events', t: 'EventEmitter and Callbacks',
  b: `<ul><li>Many Node APIs are <b>event emitters</b>: <code>server.on('request')</code>, <code>stream.on('data')</code>, <code>process.on('SIGTERM')</code>.</li><li>Always handle the <code>'error'</code> event; an unhandled one crashes the process.</li><li>Old APIs use <b>error-first callbacks</b> <code>(err, result) =&gt;</code>; wrap them with <code>util.promisify</code>.</li><li>Remove listeners you add, or memory leaks build up.</li></ul>`,
  ex: { l: 'js', c: `
import { EventEmitter } from 'node:events';

class TaskBus extends EventEmitter {}
const bus = new TaskBus();
bus.on('created', (task) => console.log('notify', task.title));
bus.on('error', (err) => console.error('bus error', err));
bus.emit('created', { title: 'Review claim' });` } },
{ id: 'threads', t: 'Child Processes and Worker Threads',
  b: `<ul><li><b>Child process</b> (<code>spawn</code>, <code>execFile</code>): run another program (psql, ffmpeg, git). Never build the command from user input with a shell; pass arguments as an array.</li><li><b>Worker threads</b>: run CPU-heavy JavaScript in parallel without blocking the main loop.</li><li><b>Cluster</b> / multiple pods: run several Node processes to use several CPU cores. In Kubernetes, use more pods instead.</li></ul>`,
  ex: { l: 'js', c: `
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);

const { stdout } = await run('psql', ['-X', '-c', 'select now()'], { timeout: 10_000 });
console.log(stdout);` } },
{ id: 'debugging', t: 'Debugging and Logging in Node',
  b: `<ul><li><code>node --inspect dist/main.js</code>, then open <code>chrome://inspect</code>: breakpoints, step through, inspect variables.</li><li>VS Code can attach to the same port.</li><li>Use a structured logger (pino) instead of <code>console.log</code> in services: levels, JSON output, request ids.</li><li><code>process.memoryUsage()</code> and heap snapshots find memory leaks.</li></ul>` }
];

/* ======================= NESTJS ======================= */
D.nestjs = [
{ after: 'providers', id: 'modules-deep', t: 'Modules in Depth: Dynamic and Global',
  b: `<ul><li>A module <b>exports</b> providers other modules may use; anything not exported is private.</li><li><b>Dynamic modules</b> take configuration: <code>TypeOrmModule.forRoot({...})</code> once for the app, <code>forFeature([Entity])</code> per module.</li><li><code>forRootAsync({ useFactory, inject })</code> builds config from other providers (settings).</li><li><code>@Global()</code> makes a module's exports available everywhere; use sparingly.</li><li>Circular imports need <code>forwardRef()</code>, which usually means the boundary is wrong.</li></ul>` },
{ id: 'config', t: 'Configuration',
  b: `<ul><li>Read settings once at start-up, validate them, and inject a typed config object.</li><li>Fail at start-up if something required is missing.</li><li>Never read <code>process.env</code> all over the codebase.</li></ul>`,
  ex: { l: 'ts', c: `
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        PORT: Joi.number().default(3000),
      }),
    }),
  ],
})
export class AppModule {}

@Injectable()
export class DbSettings {
  constructor(private readonly config: ConfigService) {}
  get host() { return this.config.getOrThrow<string>('DB_HOST'); }
}` } },
{ after: 'dto', id: 'pipes', t: 'Pipes: Built-in and Custom',
  b: `<ul><li><code>ParseIntPipe</code>, <code>ParseUUIDPipe</code>, <code>ParseBoolPipe</code>, <code>ParseEnumPipe</code>, <code>DefaultValuePipe</code> convert and check route params and queries.</li><li><code>ValidationPipe</code> runs class-validator on DTOs; options: <code>whitelist</code>, <code>forbidNonWhitelisted</code> (400 on unknown fields), <code>transform</code>.</li><li>Nested objects need <code>@ValidateNested()</code> + <code>@Type(() =&gt; Child)</code>.</li><li>Custom pipe: implement <code>PipeTransform</code>.</li></ul>`,
  ex: { l: 'ts', c: `
@Get(':id')
findOne(@Param('id', ParseUUIDPipe) id: string,
        @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number) { /* … */ }

export class CreateListDto {
  @IsString() name!: string;
  @ValidateNested({ each: true }) @Type(() => ItemDto) @ArrayMaxSize(500)
  items!: ItemDto[];
}` } },
{ id: 'decorators', t: 'Custom Decorators',
  b: `<ul><li><b>Param decorators</b> pull something from the request: <code>@CurrentUser()</code>.</li><li><b>Metadata decorators</b> attach info that guards read: <code>@RequirePermissions('x')</code>, <code>@Public()</code>.</li><li><code>applyDecorators()</code> combines several into one.</li></ul>`,
  ex: { l: 'ts', c: `
export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest().user,
);

export const PERMISSIONS = 'permissions';
export const RequirePermissions = (...p: string[]) => SetMetadata(PERMISSIONS, p);

export const Public = () => SetMetadata('isPublic', true);` } },
{ after: 'errors', id: 'filters', t: 'Exception Filters',
  b: `<p>An <b>exception filter</b> catches errors and decides the HTTP response. A global filter gives every endpoint the same error shape and logs unexpected errors with their stack.</p>
<ul><li>Map known errors: unique violation → 409, not found → 404.</li><li>Unknown errors → 500 with a generic message; the details go to the logs, not the client.</li><li>HTTP filters must not swallow errors from RabbitMQ consumers or event handlers.</li></ul>`,
  ex: { l: 'ts', c: `
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Errors');
  catch(err: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    if (err instanceof HttpException) return res.status(err.getStatus()).json(err.getResponse());
    if ((err as { code?: string }).code === '23505') {
      return res.status(409).json({ code: 'DUPLICATE', message: 'This already exists.' });
    }
    this.logger.error(err);
    res.status(500).json({ code: 'INTERNAL', message: 'Something went wrong.' });
  }
}` } },
{ after: 'middleware', id: 'interceptors', t: 'Interceptors in Depth',
  b: `<ul><li><b>Timeout</b>: fail a slow request after N seconds.</li><li><b>Logging/metrics</b>: duration and status of every call.</li><li><b>Serialization</b>: <code>ClassSerializerInterceptor</code> with <code>@Exclude()</code> hides fields like password hashes.</li><li><b>Caching</b> responses for read endpoints.</li></ul>`,
  ex: { l: 'ts', c: `
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(_: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(timeout(15_000), catchError(err =>
      throwError(() => err instanceof TimeoutError
        ? new RequestTimeoutException({ code: 'TIMEOUT', message: 'The request took too long.' })
        : err)));
  }
}` } },
{ id: 'lifecycle', t: 'Lifecycle Hooks and Shutdown',
  b: `<ul><li><code>onModuleInit</code>: after a module's providers are ready (open a connection, warm a cache).</li><li><code>onApplicationBootstrap</code>: after the whole app is ready.</li><li><code>onModuleDestroy</code> / <code>onApplicationShutdown(signal)</code>: close connections, stop consumers.</li><li>Call <code>app.enableShutdownHooks()</code> so SIGTERM triggers them.</li></ul>` },
{ id: 'scheduling-events', t: 'Scheduled Jobs and In-Process Events',
  b: `<ul><li><code>@nestjs/schedule</code>: <code>@Cron('0 0 * * *')</code>, <code>@Interval(60000)</code>. Remember: every replica runs it unless you add a lock or lease.</li><li><code>@nestjs/event-emitter</code>: <code>@OnEvent('task.created')</code> for decoupling inside one process. Not durable: if the process dies, the event is lost. Use a queue for anything that must happen.</li></ul>` },
{ id: 'uploads', t: 'File Uploads and Downloads',
  b: `<ul><li><code>FileInterceptor('file')</code> + <code>@UploadedFile()</code> receive multipart uploads.</li><li>Always set size limits and check type (by content, not only by extension).</li><li>Store files in object storage, not on the pod's disk (pods are disposable).</li><li>Stream big downloads with <code>StreamableFile</code>.</li></ul>`,
  ex: { l: 'ts', c: `
@Post('import')
@UseInterceptors(FileInterceptor('file', { limits: { fileSize: 5 * 1024 * 1024 } }))
import(@UploadedFile(new ParseFilePipe({ validators: [new FileTypeValidator({ fileType: 'text/csv' })] }))
       file: Express.Multer.File) {
  return this.lists.importCsv(file.buffer);
}` } },
{ id: 'swagger', t: 'Swagger / OpenAPI in Nest',
  b: `<ul><li><code>@ApiTags</code>, <code>@ApiOperation</code>, <code>@ApiProperty</code>, <code>@ApiResponse</code> describe endpoints.</li><li><code>SwaggerModule.setup('docs', app, document)</code> serves an interactive page.</li><li>Keep decorators in sync with real behaviour; wrong docs are worse than none.</li></ul>` },
{ after: 'testing', id: 'e2e', t: 'End-to-End API Tests with Supertest',
  b: `<p>Start the real Nest app in a test (with a test database), call it over HTTP and check results, including guards and validation.</p>`,
  ex: { l: 'ts', c: `
let app: INestApplication;
beforeAll(async () => {
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = mod.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  await app.init();
});

it('rejects an empty title', () =>
  request(app.getHttpServer()).post('/tasks').send({ title: '' }).expect(400));

afterAll(() => app.close());` } },
{ id: 'scopes', t: 'Provider Scopes and Request Context',
  b: `<ul><li>Providers are <b>singletons</b> by default: one instance shared by all requests. Never store per-request data in their fields.</li><li><code>Scope.REQUEST</code> creates one per request, but it spreads to everything that injects it and is slower; it also breaks in jobs and consumers that have no request.</li><li>Prefer passing the user explicitly, or <code>AsyncLocalStorage</code> for request context.</li></ul>` }
];

/* ======================= API DESIGN ======================= */
D.api = [
{ after: 'resources', id: 'methods-deep', t: 'PUT vs PATCH, and Status Codes in Practice',
  b: `<ul><li><b>PUT</b> replaces the whole resource; missing fields are cleared. <b>PATCH</b> changes only the fields sent.</li><li><b>201</b> + body (and a <code>Location</code> header) after create; <b>204</b> after delete; <b>202 Accepted</b> when work continues in the background.</li><li><b>400</b> malformed input, <b>422</b> valid JSON but breaks a rule (some teams use 400 for both), <b>401</b>, <b>403</b>, <b>404</b>, <b>409</b> conflict/duplicate, <b>412</b> precondition failed (stale version), <b>429</b> too many requests.</li><li>Return <b>404</b> rather than 403 when even revealing that something exists is a leak.</li></ul>` },
{ after: 'paging', id: 'filtering', t: 'Filtering, Sorting and Field Selection',
  b: `<ul><li>Filters as query params: <code>?status=open&amp;ownerId=7</code>.</li><li>Sorting: <code>?sort=-createdAt,name</code> (minus = descending). Allow-list sortable fields; never pass raw input into SQL.</li><li>Search: <code>?q=claim</code>.</li><li>Field selection: <code>?fields=id,name</code> for lighter payloads.</li><li>Cap every limit (<code>limit</code> max 100).</li></ul>` },
{ id: 'caching', t: 'HTTP Caching: ETag and Cache-Control',
  b: `<ul><li><code>Cache-Control: no-store</code> for private data; <code>public, max-age=31536000, immutable</code> for hashed static files.</li><li><b>ETag</b>: a version of a resource. The client sends <code>If-None-Match</code>; the server answers <b>304 Not Modified</b> if unchanged.</li><li><b>Optimistic concurrency</b>: send <code>If-Match: "v7"</code> with an update; the server returns <b>412</b> if someone else changed it first, so no one silently overwrites another's edit.</li></ul>` },
{ after: 'errors', id: 'auth-apis', t: 'Authenticating APIs',
  b: `<ul><li><b>Browser apps</b>: session cookie (HttpOnly) or short-lived bearer tokens.</li><li><b>Server-to-server</b>: signed short-lived tokens (JWT) or mutual TLS.</li><li><b>Third-party integrations</b>: API keys or OAuth client credentials; scope them to the minimum and let customers rotate them.</li><li>Send tokens in headers (<code>Authorization: Bearer …</code>), never in URLs (URLs end up in logs).</li></ul>` },
{ id: 'rate-limits', t: 'Rate Limiting',
  b: `<p>Limit requests per user, tenant or key to protect the system and keep things fair.</p>
<ul><li>Answer <b>429 Too Many Requests</b> with a <code>Retry-After</code> header.</li><li>Clients should back off and retry later, with jitter.</li><li>Apply stricter limits to expensive endpoints (exports, search) and to login.</li></ul>` },
{ after: 'idempotency', id: 'async-ops', t: 'Long-Running Operations',
  b: `<p>If work takes more than a few seconds, don't hold the request open.</p>
<ol class="flow"><li><span><code>POST /exports</code> → <b>202 Accepted</b> with <code>{ "jobId": "e-91" }</code>.</span></li><li><span>The work runs in the background (queue + worker).</span></li><li><span>The client polls <code>GET /exports/e-91</code>, or the server pushes an SSE event when done.</span></li><li><span>The finished job has a download link.</span></li></ol>` },
{ id: 'webhooks', t: 'Webhooks',
  b: `<p>A <b>webhook</b> is your system calling another system's URL when something happens ("task.completed").</p>
<ul><li>Sign the payload (HMAC) so the receiver can verify it came from you.</li><li>Retry with backoff on failure; include an event id so receivers can ignore duplicates.</li><li>Receivers should answer quickly (2xx) and process asynchronously.</li><li>Guard against SSRF: validate customer-provided URLs and block internal addresses.</li></ul>` },
{ after: 'openapi', id: 'graphql-grpc', t: 'GraphQL and gRPC',
  b: `<div class="tw"><table><tr><th>Style</th><th>Strength</th><th>Cost</th></tr>
<tr><td><b>REST</b></td><td>Simple, cacheable, universal</td><td>Over/under-fetching, many calls</td></tr>
<tr><td><b>GraphQL</b></td><td>Client asks for exactly the fields it needs in one call</td><td>Harder caching, query cost control, N+1 risks</td></tr>
<tr><td><b>gRPC</b></td><td>Fast binary protocol with typed contracts; great service-to-service</td><td>Not browser-native, harder to debug by hand</td></tr></table></div>` }
];

/* ======================= SQL ======================= */
D.sql = [
{ after: 'intro', id: 'types-null', t: 'Data Types and NULL',
  b: `<ul><li>Common types: <code>integer</code>/<code>bigint</code>, <code>numeric(12,2)</code> for money, <code>text</code>, <code>boolean</code>, <code>timestamptz</code>, <code>uuid</code>, <code>jsonb</code>.</li><li><b>NULL</b> means "unknown", not zero or empty. <code>NULL = NULL</code> is not true; use <code>IS NULL</code> / <code>IS NOT NULL</code>.</li><li><code>COALESCE(a, b)</code> returns the first non-null value.</li><li>Counting: <code>count(*)</code> counts rows; <code>count(col)</code> skips NULLs.</li></ul>`,
  ex: { l: 'sql', c: `
SELECT title, COALESCE(owner_name, 'Unassigned') AS owner
FROM task
WHERE due_date IS NULL;` } },
{ after: 'group', id: 'subqueries', t: 'Subqueries, CTEs, EXISTS and CASE',
  b: `<ul><li><b>Subquery</b>: a query inside another.</li><li><b>CTE</b> (<code>WITH name AS (…)</code>): name a step to make long queries readable.</li><li><code>EXISTS</code>: "is there at least one matching row?" Often faster than <code>IN</code> for big sets.</li><li><code>CASE WHEN … THEN … ELSE … END</code>: if/else in SQL.</li><li><code>UNION ALL</code>: stack results from two queries.</li></ul>`,
  ex: { l: 'sql', c: `
WITH overdue AS (
  SELECT * FROM task WHERE status <> 'done' AND due_date < now()
)
SELECT l.name,
       count(o.id) AS overdue_tasks,
       CASE WHEN count(o.id) > 10 THEN 'red' ELSE 'ok' END AS health
FROM custom_list l
LEFT JOIN overdue o ON o.list_id = l.id
WHERE EXISTS (SELECT 1 FROM task t WHERE t.list_id = l.id)
GROUP BY l.name;` } },
{ id: 'window', t: 'Window Functions',
  b: `<p>Window functions calculate across related rows <b>without collapsing them</b> like GROUP BY does: rankings, running totals, "previous row".</p>`,
  ex: { l: 'sql', c: `
SELECT owner_id, title, created_at,
       row_number() OVER (PARTITION BY owner_id ORDER BY created_at DESC) AS nth_latest,
       count(*)     OVER (PARTITION BY owner_id)                         AS owner_total,
       lag(created_at) OVER (ORDER BY created_at)                        AS previous_created
FROM task;

-- latest task per owner:
SELECT * FROM (
  SELECT t.*, row_number() OVER (PARTITION BY owner_id ORDER BY created_at DESC) rn FROM task t
) x WHERE rn = 1;` } },
{ after: 'indexes', id: 'views', t: 'Views and Materialized Views',
  b: `<ul><li>A <b>view</b> is a saved query you can select from like a table. It always shows current data.</li><li>A <b>materialized view</b> stores the result; fast to read, but you must refresh it (<code>REFRESH MATERIALIZED VIEW CONCURRENTLY</code>). Good for heavy reports.</li></ul>` },
{ id: 'design', t: 'Schema Design and Normalisation',
  b: `<ul><li><b>Normalise</b>: store each fact once. Customer address lives in one table, referenced by id.</li><li>Relationships: <b>one-to-many</b> (list → items: foreign key on items), <b>many-to-many</b> (users ↔ roles: a join table).</li><li><b>Denormalise</b> on purpose for read speed (a cached count), and keep it in sync.</li><li>Every table gets a primary key, <code>created_at</code>, and in multi-tenant systems a tenant column.</li><li>Name things consistently: singular or plural, snake_case or camelCase, and stick to it.</li></ul>` },
{ after: 'transactions', id: 'isolation', t: 'Isolation Levels and Locking',
  b: `<ul><li><b>Read Committed</b> (Postgres default): each statement sees data committed before it started.</li><li><b>Repeatable Read</b>: the whole transaction sees one snapshot.</li><li><b>Serializable</b>: as if transactions ran one at a time; may fail and need a retry.</li><li><code>SELECT … FOR UPDATE</code> locks rows you are about to change, so two requests can't both "take the last seat".</li><li><code>FOR UPDATE SKIP LOCKED</code>: workers grab different rows from a job table without waiting on each other.</li><li><b>Deadlock</b>: two transactions wait for each other; the database kills one. Always lock rows in the same order.</li></ul>`,
  ex: { l: 'sql', c: `
BEGIN;
SELECT id FROM job WHERE status = 'pending'
ORDER BY created_at
FOR UPDATE SKIP LOCKED
LIMIT 10;
-- process them, then:
UPDATE job SET status = 'done' WHERE id = ANY($1);
COMMIT;` } }
];

/* ======================= POSTGRES ======================= */
D.postgres = [
{ after: 'intro', id: 'roles', t: 'Databases, Schemas, Roles and Permissions',
  b: `<ul><li>One Postgres <b>server</b> holds many <b>databases</b>; each database holds <b>schemas</b> (namespaces) that hold tables.</li><li><b>Roles</b> are users or groups. <code>GRANT SELECT, INSERT ON … TO app_user</code>.</li><li>The application should not connect as a superuser; give it only what it needs.</li></ul>` },
{ after: 'types', id: 'jsonb', t: 'JSONB in Depth',
  b: `<ul><li><code>-&gt;</code> returns JSON, <code>-&gt;&gt;</code> returns text: <code>settings-&gt;&gt;'vendor'</code>.</li><li><code>@&gt;</code> "contains": <code>WHERE attrs @&gt; '{"region":"EU"}'</code>.</li><li><code>?</code> key exists; <code>jsonb_set</code> updates part of a document.</li><li>A <b>GIN index</b> makes containment queries fast.</li><li>Use JSONB for flexible, rarely-filtered data; use real columns for fields you filter, join or constrain.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE INDEX IF NOT EXISTS case_attrs_gin ON case_instance USING gin (attrs);
SELECT id FROM case_instance WHERE attrs @> '{"product":"motor"}';
UPDATE case_instance SET attrs = jsonb_set(attrs, '{priority}', '"high"') WHERE id = $1;` } },
{ after: 'constraints', id: 'index-types', t: 'Index Types and Strategy',
  b: `<div class="tw"><table><tr><th>Index</th><th>Use</th></tr>
<tr><td>B-tree (default)</td><td>Equality, ranges, sorting</td></tr>
<tr><td>Composite <code>(tenant_id, status, created_at)</code></td><td>Queries filtering on the leading columns; order matters</td></tr>
<tr><td>Partial <code>WHERE status = 'open'</code></td><td>Index only the rows you query</td></tr>
<tr><td>Unique</td><td>Enforce no duplicates</td></tr>
<tr><td>GIN</td><td>JSONB, arrays, full-text search</td></tr>
<tr><td>BRIN</td><td>Huge append-only tables ordered by time</td></tr></table></div>
<p>Don't index everything: each index slows writes and uses space. Find unused ones in <code>pg_stat_user_indexes</code>.</p>` },
{ after: 'migrations', id: 'safe-migrations', t: 'Locks and Zero-Downtime Migrations',
  b: `<p>Some schema changes lock a table and block every query until they finish.</p>
<ul><li>Create indexes with <code>CREATE INDEX CONCURRENTLY</code> (outside a transaction).</li><li>Set <code>lock_timeout</code> so a migration gives up instead of freezing the app.</li><li>Add a NOT NULL column in steps: add nullable → backfill in batches → add the constraint.</li><li>Add foreign keys and checks as <code>NOT VALID</code>, then <code>VALIDATE CONSTRAINT</code> separately.</li><li>Backfill big tables in small batches, not one giant UPDATE.</li></ul>`,
  ex: { l: 'sql', c: `
SET lock_timeout = '5s';
CREATE INDEX CONCURRENTLY IF NOT EXISTS task_tenant_status_idx ON task (tenant_id, status);
ALTER TABLE task ADD CONSTRAINT task_list_fk FOREIGN KEY (list_id) REFERENCES custom_list(id) NOT VALID;
ALTER TABLE task VALIDATE CONSTRAINT task_list_fk;` } },
{ after: 'explain', id: 'mvcc', t: 'MVCC, VACUUM and Bloat',
  b: `<ul><li>Postgres never overwrites a row in place. An UPDATE writes a new version; old versions stay until no transaction needs them (<b>MVCC</b>).</li><li><b>VACUUM</b> (usually autovacuum) cleans old versions. If it falls behind, tables <b>bloat</b> and get slow.</li><li>Long-running transactions block cleanup; never leave a transaction open.</li><li><code>ANALYZE</code> refreshes statistics the planner uses.</li></ul>` },
{ id: 'backups-replication', t: 'Backups, Replication and Restore',
  b: `<ul><li><code>pg_dump</code> / <code>pg_restore</code>: logical backup of one database (good for copies, small DBs).</li><li><b>Point-in-time recovery</b> (base backup + WAL archive): restore to any second. Managed cloud databases provide it.</li><li><b>Streaming replication</b>: a standby server copies changes continuously; can serve reads and take over on failure.</li></ul>`,
  ex: { l: 'bash', c: `
pg_dump -h localhost -U postgres -d app_dev -Fc -f app_dev.dump
pg_restore -h localhost -U postgres -d app_copy --clean --if-exists app_dev.dump` } },
{ after: 'scale', id: 'fts-extensions', t: 'Full-Text Search and Extensions',
  b: `<ul><li>Built-in full-text search: <code>to_tsvector</code> / <code>to_tsquery</code> with a GIN index. Good enough for many apps before adding a search engine.</li><li><b>Extensions</b> add features: <code>uuid-ossp</code> and <code>pgcrypto</code> (ids, hashing), <code>pg_trgm</code> (fuzzy LIKE), <code>pg_stat_statements</code> (slowest queries).</li></ul>` }
];

/* ======================= TYPEORM ======================= */
D.typeorm = [
{ after: 'entities', id: 'relations', t: 'Relations',
  b: `<ul><li><code>@ManyToOne</code> on the child, <code>@OneToMany</code> on the parent; the foreign key lives on the "many" side.</li><li><code>@ManyToMany</code> + <code>@JoinTable</code> for join tables.</li><li>Load relations explicitly: <code>find({ relations: { items: true } })</code> or a query builder join.</li><li>Avoid <code>eager: true</code> on big relations; it loads them everywhere.</li></ul>`,
  ex: { l: 'ts', c: `
@Entity('prj_custom_list')
export class CustomList {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @OneToMany(() => CustomListItem, (i) => i.list) items!: CustomListItem[];
}

@Entity('prj_custom_list_item')
export class CustomListItem {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @ManyToOne(() => CustomList, (l) => l.items, { onDelete: 'CASCADE' }) list!: CustomList;
  @Column() value!: string;
}` } },
{ after: 'querybuilder', id: 'performance', t: 'Query Performance in TypeORM',
  b: `<ul><li>Select only needed columns: <code>select: { id: true, name: true }</code>.</li><li>Paginate with <code>take</code>/<code>skip</code> carefully: with joined collections, use a two-step query (ids first, then details).</li><li>Watch for N+1: load related data in one query.</li><li>Turn on query logging locally to see the SQL TypeORM generates.</li><li>Release query runners you create manually (<code>finally { await qr.release(); }</code>).</li></ul>` },
{ after: 'transactions', id: 'locking', t: 'Optimistic and Pessimistic Locking',
  b: `<ul><li><b>Optimistic</b>: add <code>@VersionColumn() version</code>. Update only if the version still matches; otherwise someone else changed it → return 409/412.</li><li><b>Pessimistic</b>: <code>setLock('pessimistic_write')</code> locks the row until the transaction ends.</li></ul>`,
  ex: { l: 'ts', c: `
const result = await repo.createQueryBuilder()
  .update(CustomList)
  .set({ name: dto.name, version: () => 'version + 1' })
  .where('id = :id AND version = :version', { id, version: dto.version })
  .execute();
if (!result.affected) throw new ConflictException({ code: 'STALE', message: 'Someone else changed this list. Reload and try again.' });` } },
{ id: 'soft-delete', t: 'Soft Deletes and Listeners',
  b: `<ul><li><code>@DeleteDateColumn()</code> + <code>softDelete()</code>: mark rows deleted instead of removing them; normal finds skip them.</li><li>Remember unique constraints and indexes still include soft-deleted rows.</li><li><b>Subscribers</b> (<code>EntitySubscriberInterface</code>) react to inserts/updates. Keep them light; publishing events from them must still respect "after commit".</li></ul>` },
{ id: 'migrations', t: 'Migrations with an ORM',
  b: `<ul><li><code>synchronize: true</code> changes the schema to match entities automatically. Fine for learning; dangerous in production (it can drop columns).</li><li>TypeORM can generate migration files from entity changes; always read and fix them.</li><li>Many teams write plain SQL migrations for full control.</li></ul>` }
];

/* ======================= TESTING ======================= */
D.testing = [
{ after: 'unit', id: 'doubles', t: 'Test Doubles: Stub, Spy, Mock, Fake',
  b: `<div class="tw"><table><tr><th>Double</th><th>Does</th></tr><tr><td>Stub</td><td>Returns canned answers</td></tr><tr><td>Spy</td><td>Records calls to a real or fake function</td></tr><tr><td>Mock</td><td>A stub with expectations about how it is called</td></tr><tr><td>Fake</td><td>A working light version (in-memory repository)</td></tr></table></div>
<p>Prefer fakes and real objects where cheap; over-mocking makes tests pass even when the code is wrong.</p>` },
{ id: 'tdd', t: 'Test-Driven Development',
  b: `<ol class="flow"><li><span><b>Red</b>: write a failing test for the next small behaviour.</span></li><li><span><b>Green</b>: write the simplest code to pass.</span></li><li><span><b>Refactor</b>: clean up with the test as a safety net.</span></li></ol>
<p>Especially useful for bug fixes: first write a test that reproduces the bug, then fix it. The bug can never come back silently.</p>` },
{ after: 'api-tests', id: 'contract', t: 'Contract Tests',
  b: `<p>When a frontend and backend (or two services) are deployed separately, a <b>contract test</b> checks that the provider still returns what the consumer expects: fields, types, status codes. It catches breaking API changes before release.</p>` },
{ id: 'test-data', t: 'Test Data Builders and Factories',
  b: `<p>Create test objects through small builder functions with sensible defaults, overriding only what the test cares about. Tests become shorter and survive model changes.</p>`,
  ex: { l: 'ts', c: `
const aTask = (over: Partial<Task> = {}): Task => ({
  id: crypto.randomUUID(), title: 'Review claim', done: false, tenantId: 'org-a', ...over,
});

it('hides tasks of other tenants', () => {
  const visible = filterForTenant([aTask(), aTask({ tenantId: 'org-b' })], 'org-a');
  expect(visible).toHaveLength(1);
});` } }
];

/* ======================= RABBITMQ ======================= */
D.rabbitmq = [
{ after: 'exchanges', id: 'routing-deep', t: 'Routing Keys and Wildcards',
  b: `<ul><li>Topic routing keys are dot-separated words: <code>tasks.task.assigned</code>.</li><li><code>*</code> matches exactly one word: <code>tasks.*.completed</code>.</li><li><code>#</code> matches zero or more words: <code>audit.#</code>.</li><li><b>Headers</b> exchanges route on message headers instead of the key (rare).</li><li>The default exchange routes directly to a queue named by the key.</li></ul>` },
{ id: 'queues-deep', t: 'Queue Types and Arguments',
  b: `<ul><li><b>durable</b>: the queue survives a broker restart. <b>persistent</b> messages: they survive too.</li><li><b>Quorum queues</b>: replicated across nodes for safety; the recommended type for important data.</li><li>Arguments: <code>x-dead-letter-exchange</code>, <code>x-message-ttl</code> (expire messages), <code>x-max-length</code> (cap size), <code>x-single-active-consumer</code> (strict order).</li><li>Changing arguments of an existing queue fails ("PRECONDITION_FAILED"): you must create a new queue and migrate.</li></ul>` },
{ after: 'ack-dlq', id: 'retry-delay', t: 'Retry with Delay Queues',
  b: `<p>Retrying instantly often fails again (the dependency is still down). A <b>delay queue</b> holds failed messages for a while, then sends them back.</p>
<ol class="flow"><li><span>Consumer fails → publishes the message to <code>work.retry</code> with an attempt counter header.</span></li><li><span><code>work.retry</code> has a TTL (say 30 s) and dead-letters back to the main exchange.</span></li><li><span>After N attempts, send it to the DLQ instead.</span></li></ol>` },
{ id: 'concurrency', t: 'Prefetch, Concurrency and Ordering',
  b: `<ul><li><b>Prefetch</b> = how many unacked messages one consumer holds. Too high: one slow consumer hoards work. Too low: throughput drops.</li><li>Scale by adding consumers (pods); RabbitMQ round-robins between them.</li><li>With several consumers, <b>order is not guaranteed</b>. If order matters per entity, route by key to one queue with a single active consumer, or carry versions and ignore stale messages.</li></ul>` },
{ id: 'monitoring', t: 'Monitoring RabbitMQ',
  b: `<ul><li>The management UI (port 15672) shows queues, message rates, consumers and unacked counts.</li><li>Alert on: queue depth growing steadily, DLQ not empty, zero consumers on an important queue, memory or disk alarms.</li><li><code>rabbitmqctl list_queues name messages consumers</code> from the command line.</li></ul>` },
{ id: 'kafka', t: 'RabbitMQ vs Kafka',
  b: `<div class="tw"><table><tr><th></th><th>RabbitMQ</th><th>Kafka</th></tr>
<tr><td>Model</td><td>Message broker: messages are removed once acked</td><td>Event log: messages kept for days, consumers track their position</td></tr>
<tr><td>Best for</td><td>Task queues, routing, request work</td><td>Event streams, analytics, replaying history</td></tr>
<tr><td>Ordering</td><td>Per queue (with one consumer)</td><td>Per partition</td></tr>
<tr><td>Throughput</td><td>High</td><td>Very high</td></tr></table></div>` }
];

/* ======================= REDIS ======================= */
D.redis = [
{ after: 'types', id: 'persistence', t: 'Persistence and Eviction',
  b: `<ul><li><b>RDB</b>: periodic snapshots. <b>AOF</b>: a log of every write. Both reduce data loss on restart; neither makes Redis a primary database.</li><li><code>maxmemory</code> + an <b>eviction policy</b> decide what to drop when memory is full: <code>allkeys-lru</code> for caches, <code>noeviction</code> for data you can't lose (writes fail instead).</li></ul>` },
{ after: 'cache', id: 'stampede', t: 'Cache Stampede and Patterns',
  b: `<ul><li><b>Stampede</b>: a popular key expires and hundreds of requests hit the database at once. Fix with a short lock so one request refreshes, or with jittered TTLs.</li><li><b>Write-through</b>: update cache and database together. <b>Write-behind</b>: write cache first, database later (risky).</li><li>Cache <b>negative</b> results briefly (not found) to stop repeated misses.</li></ul>` },
{ after: 'scheduler', id: 'pubsub-streams', t: 'Pub/Sub and Streams',
  b: `<ul><li><b>Pub/Sub</b>: fire-and-forget broadcast; subscribers that are offline miss messages. Good for live UI hints.</li><li><b>Streams</b> (<code>XADD</code>, <code>XREADGROUP</code>): a durable log with consumer groups and acks, like a small Kafka.</li><li><code>MULTI</code>/<code>EXEC</code> transactions and Lua scripts make multi-step changes atomic.</li></ul>` },
{ after: 'locks', id: 'ha', t: 'High Availability: Sentinel and Cluster',
  b: `<ul><li><b>Replication</b>: replicas copy a primary.</li><li><b>Sentinel</b>: watches the primary and promotes a replica if it fails.</li><li><b>Cluster</b>: splits keys across nodes (hash slots) for more memory and throughput; multi-key operations must use keys in the same slot (hash tags <code>{tenant:42}:...</code>).</li><li>Managed Redis services handle most of this for you.</li></ul>` }
];

/* ======================= SEARCH ======================= */
D.search = [
{ after: 'index', id: 'relevance', t: 'Relevance, Facets and Settings',
  b: `<ul><li><b>Searchable attributes</b> in priority order (title before description).</li><li><b>Ranking rules</b>: typo count, word proximity, exact match, then custom sorts.</li><li><b>Filterable attributes</b> enable filters and <b>facets</b> (counts per status shown beside results).</li><li><b>Synonyms</b> ("claim" = "case") and <b>stop words</b>.</li><li>Typo tolerance settings per word length.</li></ul>` }
];

/* ======================= SECURITY ======================= */
D.security = [
{ after: 'sessions', id: 'passwords', t: 'Storing Passwords',
  b: `<ul><li>Never store passwords in plain text or with fast hashes (MD5, SHA-256).</li><li>Use a slow, salted password hash: <b>argon2id</b> or <b>bcrypt</b>.</li><li>Better still: let an identity provider handle passwords and MFA, using a service such as Microsoft Entra ID, Auth0 or Keycloak.</li></ul>`,
  ex: { l: 'ts', c: `
import argon2 from 'argon2';
const hash = await argon2.hash(password);          // store this
const ok = await argon2.verify(hash, attempt);     // on login` } },
{ id: 'csrf-cors', t: 'CSRF and CORS',
  b: `<ul><li><b>CSRF</b>: another site tricks a logged-in browser into sending a request with its cookies. Defences: <code>SameSite=Lax/Strict</code> cookies, CSRF tokens for cookie-based forms, and never changing data on GET.</li><li><b>CORS</b>: tells browsers which other origins may read your responses. Allow-list exact origins; never combine <code>*</code> with credentials.</li></ul>` },
{ after: 'owasp', id: 'headers', t: 'Security Headers',
  b: `<div class="tw"><table><tr><th>Header</th><th>Protects against</th></tr>
<tr><td><code>Content-Security-Policy</code></td><td>XSS: limits where scripts may load from</td></tr>
<tr><td><code>Strict-Transport-Security</code></td><td>Downgrade to plain HTTP</td></tr>
<tr><td><code>X-Content-Type-Options: nosniff</code></td><td>Browsers guessing file types</td></tr>
<tr><td><code>X-Frame-Options</code> / <code>frame-ancestors</code></td><td>Clickjacking in iframes</td></tr>
<tr><td><code>Referrer-Policy</code></td><td>Leaking URLs to other sites</td></tr></table></div>` },
{ id: 'validation', t: 'Validate Input, Encode Output',
  b: `<ul><li><b>Validate</b> every input on the server: type, length, format, allowed values. Reject, don't "fix".</li><li><b>Encode</b> output for its context: HTML-escape in pages, parameters in SQL, arguments arrays for shell commands.</li><li>Limit sizes: request bodies, uploads, array lengths, page sizes.</li><li>Never pass user input to <code>eval</code>, <code>new Function</code> or a template engine as code.</li></ul>` },
{ id: 'ssrf', t: 'SSRF and Outbound Calls',
  b: `<p><b>Server-Side Request Forgery</b>: an attacker makes your server call a URL of their choice, such as internal admin services or cloud metadata endpoints.</p>
<ul><li>Allow-list hosts for outbound calls.</li><li>Block private and link-local IP ranges after DNS resolution.</li><li>Never forward internal tokens to user-supplied URLs.</li><li>Set timeouts and size limits on responses.</li></ul>` },
{ id: 'encryption', t: 'Encryption In Transit and At Rest',
  b: `<ul><li><b>In transit</b>: TLS everywhere, including database and broker connections in the cloud.</li><li><b>At rest</b>: cloud disks and databases encrypt by default; add field-level encryption for very sensitive data.</li><li>Keys live in a key vault, are rotated, and never sit next to the data they protect.</li><li>Hashing is one-way (passwords); encryption is two-way (data you must read back).</li></ul>` },
{ id: 'abuse', t: 'Brute Force, Rate Limits and Account Safety',
  b: `<ul><li>Rate-limit login and password reset per account and per IP.</li><li>Use MFA for admins.</li><li>Give the same response for "wrong user" and "wrong password" so attackers can't list accounts.</li><li>Log and alert on unusual patterns: many failures, logins from new countries.</li></ul>` },
{ id: 'privacy', t: 'Personal Data and Privacy',
  b: `<ul><li>Collect only what you need; know where personal data (PII) lives.</li><li>Keep it out of logs, URLs and analytics.</li><li>Support deletion and export requests (GDPR and similar laws).</li><li>Set retention periods and delete old data automatically.</li><li>Restrict who can see production data; audit access.</li></ul>` }
];

})(window.SCHOOL_DEEP);

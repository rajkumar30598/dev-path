window.SCHOOL_TRACKS = (window.SCHOOL_TRACKS || []).concat([{
id: 'be', name: 'Backend', topics: [

/* =================== NODE =================== */
{ id: 'node', name: 'Node.js', level: 'beg', blurb: 'JavaScript on the server: the event loop, packages, HTTP servers and config.', lessons: [
{ id: 'intro', t: 'Node.js Introduction',
  b: `<p><b>Node.js</b> runs JavaScript outside the browser, on servers and in your terminal. It has no DOM; instead it can read files, open network ports and talk to databases.</p>
<ul><li>Run a file: <code>node app.js</code>.</li><li><b>bun</b> is a faster alternative runtime and package manager. Many teams use bun to install and run scripts, and Node to run the services.</li></ul>`,
  ex: { l: 'bash', c: `
node --version
echo 'console.log("Hello from the server")' > hello.js
node hello.js` },
  x: { q: 'Which command runs a file called app.js with Node?', a: ['node app.js'], h: 'node ...' } },

{ id: 'event-loop', t: 'The Event Loop',
  b: `<p>Node runs your JavaScript on <b>one thread</b>. While it waits for a database or network, it does other work. When the result is ready, a callback is queued and run.</p>
<div class="life"><b>Real-life example</b><p>One waiter serving many tables. They take an order, give it to the kitchen, and serve other tables while the food cooks. A waiter who stood at the kitchen door would serve one table an hour.</p></div>
<p><b>Rule:</b> never block the loop with heavy synchronous work (huge loops, sync file reads, big JSON parsing on every request). Everyone waits.</p>`,
  ex: { l: 'js', c: `
console.log("1. start");
setTimeout(() => console.log("4. timer callback"), 0);
Promise.resolve().then(() => console.log("3. promise callback"));
console.log("2. end of script");` }, run: true,
  x: { q: 'How many threads run your JavaScript in Node? (a number)', a: ['1', 'one'], h: 'Like one waiter.' } },

{ id: 'packages', t: 'Packages, npm and bun',
  b: `<ul><li><code>package.json</code> lists your project's dependencies and scripts.</li><li>The <b>lockfile</b> (<code>bun.lock</code>, <code>package-lock.json</code>) pins exact versions, so every machine installs the same thing.</li><li><code>dependencies</code> ship to production; <code>devDependencies</code> are only for building and testing.</li><li>A <b>monorepo workspace</b> links local packages together.</li></ul>`,
  ex: { l: 'bash', c: `
bun install --frozen-lockfile   # install exactly what the lockfile says
bun run lint                    # run a script from package.json
bun add zod                     # add a dependency` },
  x: { q: 'Which file pins the exact installed versions in a bun project?', a: ['bun.lock', 'bun.lockb', 'lockfile'], h: 'bun.____' } },

{ id: 'http-server', t: 'A Plain HTTP Server',
  b: `<p>Before frameworks, see the bare idea: listen on a port, read the request, write a response.</p>
<p>Frameworks like NestJS add routing, validation, DI and error handling on top of exactly this.</p>`,
  ex: { l: 'js', c: `
// server.js  →  node server.js  →  open http://localhost:3000/health
const http = require('node:http');

const server = http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }
  res.writeHead(404);
  res.end();
});

server.listen(3000, () => console.log('Listening on 3000'));` },
  x: { q: 'Which method makes the server start accepting connections on a port?', a: ['listen', 'listen()', 'server.listen'], h: 'You "listen" on a port.' } },

{ id: 'config', t: 'Environment Variables and Config',
  b: `<p>Settings that change between environments come from <b>environment variables</b>: <code>process.env.DB_HOST</code>.</p>
<ul><li>Validate config at start-up and <b>fail fast</b> if something required is missing.</li><li>An empty string should count as "not set".</li><li>Never commit secrets. Never give a secret a default value in code.</li></ul>`,
  ex: { l: 'ts', c: `
const port = Number(process.env.PORT ?? 3000);
const dbHost = process.env.DB_HOST;
if (!dbHost) {
  console.error('DB_HOST is required');
  process.exit(1);
}` },
  x: { q: 'Which object holds environment variables in Node?', a: ['process.env'], h: 'process.___' } },

{ id: 'shutdown', t: 'Errors and Graceful Shutdown',
  b: `<ul><li>Always <code>await</code> or <code>.catch()</code> promises. An unhandled rejection can crash the process.</li><li>Set timeouts on outgoing HTTP calls. A call with no timeout can hang forever.</li><li>On <code>SIGTERM</code> (sent when a container is stopped), stop taking new work, finish current work, close DB pools, then exit.</li></ul>`,
  ex: { l: 'ts', c: `
process.on('SIGTERM', async () => {
  console.log('Shutting down…');
  await server.close();
  await db.destroy();
  process.exit(0);
});` },
  x: { q: 'Which signal does Kubernetes send to ask a process to stop?', a: ['sigterm'], h: 'SIG____' } }
]},

/* =================== NESTJS =================== */
{ id: 'nestjs', name: 'NestJS', level: 'int', blurb: 'Angular-style backend framework: modules, controllers, providers, DTOs, guards.', lessons: [
{ id: 'intro', t: 'NestJS Introduction',
  b: `<p><b>NestJS</b> is a Node.js framework inspired by Angular. It uses modules, decorators and dependency injection.</p>
<div class="tw"><table><tr><th>Angular</th><th>NestJS</th></tr><tr><td>@NgModule</td><td>@Module</td></tr><tr><td>Component</td><td>@Controller</td></tr><tr><td>Service</td><td>Provider</td></tr><tr><td>Route guard</td><td>Guard</td></tr><tr><td>Interceptor</td><td>Interceptor / middleware</td></tr><tr><td>Form validators</td><td>DTO + ValidationPipe</td></tr></table></div>
<p><b>Request order:</b> middleware → guards → interceptors → pipes → controller → service → (exception filter if anything throws).</p>`,
  x: { q: 'In NestJS, which decorator marks a class that handles HTTP routes?', a: ['@Controller', 'controller', '@controller'], h: '@C...' } },

{ id: 'controllers', t: 'Controllers and Routes',
  b: `<p>A <b>controller</b> maps URLs to methods. It reads the request and hands work to a service. It holds no business logic.</p>
<ul><li><code>@Get()</code>, <code>@Post()</code>, <code>@Patch(':id')</code>, <code>@Delete(':id')</code>.</li><li><code>@Param('id')</code>, <code>@Query()</code>, <code>@Body()</code> read parts of the request.</li><li>Never change data in a <code>@Get</code>.</li></ul>`,
  ex: { l: 'ts', c: `
@Controller('custom-list')
export class CustomListController {
  constructor(private readonly lists: CustomListService) {}

  @Get()
  findAll(@Query() q: ListQueryDto, @CurrentUser() user: UserInfo) {
    return this.lists.findAll(q, user);
  }

  @Post('create')
  create(@Body() dto: CreateCustomListDto, @CurrentUser() user: UserInfo) {
    return this.lists.create(dto, user);
  }
}` },
  x: { q: 'Which decorator reads the JSON body of a request?', a: ['@Body()', '@Body', 'body'], h: '@B...' } },

{ id: 'providers', t: 'Providers and Dependency Injection',
  b: `<p>A <b>provider</b> (usually a service) is a class marked <code>@Injectable()</code>. Nest creates one and passes it into any constructor that asks for it.</p>
<p>A <b>module</b> lists its controllers and providers, and what it exports to other modules.</p>`,
  ex: { l: 'ts', c: `
@Injectable()
export class CustomListService {
  constructor(
    @InjectRepository(CustomListEntity) private readonly repo: Repository<CustomListEntity>,
    private readonly audit: AuditPublisher,
  ) {}
}

@Module({
  imports: [TypeOrmModule.forFeature([CustomListEntity])],
  controllers: [CustomListController],
  providers: [CustomListService],
})
export class CustomListModule {}` },
  x: { q: 'Which decorator lets Nest inject a class?', a: ['@Injectable()', '@Injectable', 'injectable'], h: '@Inj...' } },

{ id: 'dto', t: 'DTOs and Validation',
  b: `<p>A <b>DTO</b> (Data Transfer Object) is a class that describes a valid request body. <code>class-validator</code> decorators check it; <code>ValidationPipe</code> runs the checks.</p>
<ul><li><code>whitelist: true</code> strips unknown fields (blocks mass assignment).</li><li><code>transform: true</code> turns plain JSON into the DTO class and converts types.</li><li>A DTO must be a class, never an interface: interfaces disappear at runtime.</li></ul>`,
  ex: { l: 'ts', c: `
export class CreateCustomListDto {
  @IsString() @IsNotEmpty() @MaxLength(40)
  name!: string;

  @IsUUID()
  projectId!: string;

  @IsOptional() @IsString() @MaxLength(500)
  description?: string;
}` },
  x: { q: 'Which ValidationPipe option removes fields the DTO does not declare?', a: ['whitelist', 'whitelist: true'], h: 'white...' } },

{ id: 'guards', t: 'Guards',
  b: `<p>A <b>guard</b> runs before the controller and returns true (go on) or false / throws (stop). Used for login checks, permissions and tenant checks.</p>
<p>Guards can read <b>metadata</b> set by decorators on the route, like the permissions it needs.</p>`,
  ex: { l: 'ts', c: `
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  canActivate(ctx: ExecutionContext): boolean {
    const needed = this.reflector.get<string[]>('permissions', ctx.getHandler());
    if (!needed?.length) return true;
    const user = ctx.switchToHttp().getRequest().user;
    return needed.every(p => user.permissions.includes(p));
  }
}` },
  x: { q: 'Which interface does a Nest guard implement?', a: ['CanActivate', 'canactivate'], h: 'Can...' } },

{ id: 'errors', t: 'Exceptions and Error Shape',
  b: `<p>Throw Nest's HTTP exceptions; an <b>exception filter</b> turns them into JSON responses.</p>
<ul><li><code>BadRequestException</code> 400, <code>UnauthorizedException</code> 401, <code>ForbiddenException</code> 403, <code>NotFoundException</code> 404, <code>ConflictException</code> 409.</li><li>Map a Postgres unique violation (code <code>23505</code>) to 409.</li><li>Never send stack traces or raw SQL errors to the client.</li></ul>`,
  ex: { l: 'ts', c: `
throw new BadRequestException({
  code: 'LOG_BACKEND_INVALID',
  message: 'Unknown log backend vendor',
});` },
  x: { q: 'Which HTTP status should a duplicate unique key return?', a: ['409'], h: 'Conflict.' } },

{ id: 'middleware', t: 'Middleware and Interceptors',
  b: `<ul><li><b>Middleware</b> runs first, on the raw request: sessions, CORS, request ids.</li><li><b>Interceptors</b> wrap the handler: measure time, transform the response, add logging.</li></ul>`,
  ex: { l: 'ts', c: `
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const start = Date.now();
    return next.handle().pipe(tap(() => console.log('took', Date.now() - start, 'ms')));
  }
}` },
  x: { q: 'Which runs first on a request: middleware or a guard?', a: ['middleware'], h: 'It sees the raw request.' } },

{ id: 'testing', t: 'Testing NestJS',
  b: `<p>Use <code>@nestjs/testing</code> to build a small module with fake providers, then call the service directly.</p>`,
  ex: { l: 'ts', c: `
const repo = { findOne: vi.fn(), save: vi.fn(x => x), create: vi.fn(x => x) };
const moduleRef = await Test.createTestingModule({
  providers: [CustomListService, { provide: getRepositoryToken(CustomListEntity), useValue: repo }],
}).compile();

const service = moduleRef.get(CustomListService);
await service.create({ name: 'VIP', projectId: 'p-1' }, user);
expect(repo.save).toHaveBeenCalled();` },
  x: { q: 'Which Nest helper builds a module for tests? (Test.____)', a: ['Test.createTestingModule', 'createTestingModule'], h: 'create...Module' } }
]},

/* =================== API DESIGN =================== */
{ id: 'api', name: 'API Design', level: 'int', blurb: 'Clean REST contracts: resources, paging, errors, versioning and OpenAPI.', lessons: [
{ id: 'resources', t: 'Resources and URLs',
  b: `<ul><li>Use nouns in plural: <code>/lists</code>, <code>/lists/7/items</code>.</li><li>Use HTTP methods for the action, not the URL: <code>DELETE /lists/7</code>, not <code>POST /deleteList</code>.</li><li>Return the right status: 201 with the created object, 204 for an empty success.</li></ul>`,
  x: { q: 'Which method and URL delete list 7? (e.g. GET /x)', a: ['delete /lists/7'], h: 'DELETE /lists/...' } },

{ id: 'paging', t: 'Pagination, Filtering and Sorting',
  b: `<p>Never return "everything". Lists grow.</p>
<ul><li><b>Offset paging</b>: <code>?limit=20&amp;offset=40</code>. Simple, but slow for deep pages.</li><li><b>Cursor/keyset paging</b>: <code>?limit=20&amp;after=2026-12-01T10:00Z_7</code>. Fast at any depth.</li><li>Filter and sort with query params: <code>?status=open&amp;sort=-createdAt</code>.</li></ul>`,
  ex: { l: 'json', c: `
{
  "items": [ { "id": "7", "name": "VIP" } ],
  "total": 134,
  "nextCursor": "2026-12-01T10:00:00Z_7"
}` },
  x: { q: 'Which paging style stays fast for very deep pages: offset or cursor?', a: ['cursor', 'keyset'], h: 'It remembers where you stopped.' } },

{ id: 'errors', t: 'Error Responses',
  b: `<p>Errors should be predictable for the client:</p>
<ul><li>A stable machine-readable <code>code</code>.</li><li>A human <code>message</code>.</li><li>Optional field-level details.</li><li>The right status code.</li></ul>`,
  ex: { l: 'json', c: `
HTTP/1.1 400 Bad Request
{
  "statusCode": 400,
  "code": "LIST_NAME_TOO_LONG",
  "message": "List name must be 40 characters or fewer."
}` },
  x: { q: 'Why give errors a stable "code" field? (one word: so the frontend can ___ it)', a: ['translate', 'map', 'handle', 'match'], h: 'Show a friendly translated message.' } },

{ id: 'idempotency', t: 'Idempotency',
  b: `<p>An operation is <b>idempotent</b> if doing it twice has the same effect as once. <code>GET</code>, <code>PUT</code> and <code>DELETE</code> should be. <code>POST</code> usually is not.</p>
<div class="life"><b>Real-life example</b><p>Pressing a lift button five times still calls one lift. Pressing "Pay" five times must not charge five times.</p></div>
<p>For important POSTs, accept an <code>Idempotency-Key</code> header and remember the result for that key.</p>`,
  x: { q: 'Is a normal POST usually idempotent? (yes/no)', a: ['no'], h: 'Two POSTs often create two things.' } },

{ id: 'versioning', t: 'Compatibility and Versioning',
  b: `<p>Clients and servers are deployed at different times. A change must not break the old client.</p>
<ul><li>Safe: add an optional field, add a new endpoint.</li><li>Breaking: rename or remove a field, change a type, make an optional field required.</li><li>For a breaking change: add the new thing, migrate clients, remove the old thing later.</li></ul>`,
  x: { q: 'Is renaming a response field a breaking change? (yes/no)', a: ['yes'], h: 'Old clients still read the old name.' } },

{ id: 'openapi', t: 'OpenAPI and Swagger',
  b: `<p><b>OpenAPI</b> is a standard file that describes every endpoint, parameter and response. <b>Swagger UI</b> shows it as a clickable page. Clients can be generated from it.</p>`,
  ex: { l: 'ts', c: `
@ApiTags('custom-lists')
@ApiOperation({ summary: 'Create a custom list' })
@ApiCreatedResponse({ type: CustomListDto })
@Post('create')
create(@Body() dto: CreateCustomListDto) { /* ... */ }` },
  x: { q: 'What is the name of the standard API description format?', a: ['openapi'], h: 'Open...' } }
]},

/* =================== SQL =================== */
{ id: 'sql', name: 'SQL', level: 'beg', blurb: 'Asking a database questions: SELECT, JOIN, GROUP BY, indexes and transactions.', lessons: [
{ id: 'intro', t: 'SQL Introduction',
  b: `<p><b>SQL</b> is the language for relational databases. Data lives in <b>tables</b>: rows (records) and columns (fields).</p>
<div class="life"><b>Real-life example</b><p>A spreadsheet with strict rules. Each sheet is a table, each column has a fixed type, and every row has a unique id.</p></div>
<p>Practise on your local Postgres: <code>docker exec -it app-postgres psql -U postgres</code>.</p>`,
  ex: { l: 'sql', c: `
CREATE TABLE task (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);` },
  x: { q: 'In a table, what is one record called: a row or a column?', a: ['row', 'a row'], h: 'It goes across.' } },

{ id: 'select', t: 'SELECT, WHERE, ORDER BY, LIMIT',
  b: `<p><code>SELECT</code> reads data. <code>WHERE</code> filters rows. <code>ORDER BY</code> sorts. <code>LIMIT</code> caps the count.</p>`,
  ex: { l: 'sql', c: `
SELECT id, title, status
FROM task
WHERE status = 'open'
ORDER BY created_at DESC
LIMIT 20;` },
  x: { q: 'Which clause filters rows?', a: ['where'], h: 'W...' } },

{ id: 'write', t: 'INSERT, UPDATE, DELETE',
  b: `<ul><li><code>INSERT</code> adds rows. <code>RETURNING</code> gives back what was inserted.</li><li><code>UPDATE ... SET ... WHERE</code> changes rows. <b>Forget the WHERE and you change every row.</b></li><li><code>DELETE ... WHERE</code> removes rows.</li><li><code>INSERT ... ON CONFLICT DO UPDATE</code> is an <b>upsert</b>: insert, or update if it exists.</li></ul>`,
  ex: { l: 'sql', c: `
INSERT INTO task (title) VALUES ('Review claim') RETURNING id;
UPDATE task SET status = 'done' WHERE id = '...';
DELETE FROM task WHERE status = 'cancelled';

INSERT INTO counter (name, value) VALUES ('views', 1)
ON CONFLICT (name) DO UPDATE SET value = counter.value + 1;` },
  x: { q: 'What do you call INSERT ... ON CONFLICT DO UPDATE?', a: ['upsert', 'an upsert'], h: 'update + insert' } },

{ id: 'joins', t: 'JOINs',
  b: `<p>A <b>JOIN</b> combines rows from two tables that share a value.</p>
<ul><li><code>INNER JOIN</code>: only rows with a match on both sides.</li><li><code>LEFT JOIN</code>: every row from the left, plus matches (or NULL).</li></ul>`,
  ex: { l: 'sql', c: `
SELECT l.name, i.value
FROM custom_list l
LEFT JOIN custom_list_item i ON i.list_id = l.id
WHERE l.project_id = $1;` },
  x: { q: 'Which JOIN keeps every row from the left table even without a match?', a: ['left join', 'left'], h: 'LEFT ...' } },

{ id: 'group', t: 'GROUP BY and Aggregates',
  b: `<p>Aggregates summarise rows: <code>count</code>, <code>sum</code>, <code>avg</code>, <code>min</code>, <code>max</code>. <code>GROUP BY</code> makes one result per group. <code>HAVING</code> filters groups.</p>`,
  ex: { l: 'sql', c: `
SELECT status, count(*) AS total
FROM task
GROUP BY status
HAVING count(*) > 10
ORDER BY total DESC;` },
  x: { q: 'Which clause filters groups after GROUP BY?', a: ['having'], h: 'Not WHERE.' } },

{ id: 'indexes', t: 'Indexes',
  b: `<p>An <b>index</b> is a sorted lookup structure that makes finding rows fast.</p>
<div class="life"><b>Real-life example</b><p>The index at the back of a book. Without it you read every page.</p></div>
<ul><li>Index columns you filter or join on often.</li><li>Indexes speed up reads and slow down writes a little.</li><li><code>EXPLAIN ANALYZE</code> shows whether a query used an index.</li></ul>`,
  ex: { l: 'sql', c: `
CREATE INDEX IF NOT EXISTS task_status_created_idx ON task (status, created_at DESC);
EXPLAIN ANALYZE SELECT * FROM task WHERE status = 'open' ORDER BY created_at DESC LIMIT 20;` },
  x: { q: 'Which command shows how Postgres ran a query and how long it took? (two words)', a: ['explain analyze'], h: 'EXPLAIN ...' } },

{ id: 'transactions', t: 'Transactions',
  b: `<p>A <b>transaction</b> groups statements so they all succeed or all fail. This is the A in <b>ACID</b> (Atomic, Consistent, Isolated, Durable).</p>
<div class="life"><b>Real-life example</b><p>A bank transfer: take from A and add to B. If the second step fails, the first must be undone.</p></div>`,
  ex: { l: 'sql', c: `
BEGIN;
UPDATE account SET balance = balance - 100 WHERE id = 'A';
UPDATE account SET balance = balance + 100 WHERE id = 'B';
COMMIT;   -- or ROLLBACK; to undo both` },
  x: { q: 'Which command undoes everything since BEGIN?', a: ['rollback'], h: 'Roll it back.' } }
]},

/* =================== POSTGRES =================== */
{ id: 'postgres', name: 'PostgreSQL', level: 'int', blurb: 'Postgres types, keys, migrations, query plans, partitions and pools.', lessons: [
{ id: 'intro', t: 'PostgreSQL and psql',
  b: `<p><b>PostgreSQL</b> is a powerful open-source relational database. This course uses version 16.</p>
<div class="tw"><table><tr><th>psql command</th><th>Does</th></tr><tr><td><code>\\l</code></td><td>List databases</td></tr><tr><td><code>\\c name</code></td><td>Connect to a database</td></tr><tr><td><code>\\dt</code></td><td>List tables</td></tr><tr><td><code>\\d table</code></td><td>Describe a table</td></tr><tr><td><code>\\q</code></td><td>Quit</td></tr></table></div>`,
  ex: { l: 'bash', c: `
docker exec -it app-postgres psql -U postgres -d app_dev
# then inside psql:
#   \\dt
#   \\d task` },
  x: { q: 'Which psql command lists tables?', a: ['\\dt', 'dt'], h: 'Backslash d t.' } },

{ id: 'types', t: 'Data Types: uuid, timestamptz, jsonb',
  b: `<ul><li><code>uuid</code>: globally unique ids, safe to create anywhere.</li><li><code>timestamptz</code>: a moment in time, stored in UTC. Always prefer it over <code>timestamp</code>.</li><li><code>jsonb</code>: flexible JSON data you can index and query.</li><li><code>text</code>: strings of any length.</li><li><code>numeric</code>: exact decimals for money. Never use float for money.</li></ul>`,
  ex: { l: 'sql', c: `
SELECT settings->>'vendor' AS vendor
FROM prj_org_log_backend
WHERE settings ? 'endpoint';` },
  x: { q: 'Which type stores a moment in time with time zone safety?', a: ['timestamptz'], h: 'timestamp + tz' } },

{ id: 'constraints', t: 'Keys and Constraints',
  b: `<ul><li><b>PRIMARY KEY</b>: unique id for each row.</li><li><b>FOREIGN KEY</b>: a column must point at an existing row in another table.</li><li><b>UNIQUE</b>: no duplicates. Violations raise error code <code>23505</code>.</li><li><b>NOT NULL</b>, <b>CHECK</b>: extra rules.</li></ul>
<p>Constraints protect data even when application code has a bug.</p>`,
  ex: { l: 'sql', c: `
ALTER TABLE custom_list
  ADD CONSTRAINT custom_list_name_unique UNIQUE ("projectId", name);` },
  x: { q: 'Which Postgres error code means a unique constraint was violated?', a: ['23505'], h: '235__' } },

{ id: 'migrations', t: 'Migrations',
  b: `<p>A <b>migration</b> is a versioned script that changes the schema. Every environment runs the same scripts in the same order.</p>
<ul><li>Make them <b>idempotent</b>: <code>IF NOT EXISTS</code>.</li><li>Keep old code working during rollouts: add first, remove later (<b>expand/contract</b>).</li><li>Write an undo script.</li></ul>`,
  ex: { l: 'sql', c: `
-- db/migrations/20260926000500_jarvis_deployment_lease.sql
BEGIN;
ALTER TABLE :"schema".jarvis_deployment
  ADD COLUMN IF NOT EXISTS "deployingSince" timestamptz;
COMMIT;` },
  x: { q: 'Which two words make a CREATE or ADD COLUMN safe to run twice?', a: ['if not exists'], h: 'IF NOT ...' } },

{ id: 'explain', t: 'Reading Query Plans',
  b: `<p><code>EXPLAIN ANALYZE</code> runs the query and shows the plan.</p>
<ul><li><b>Seq Scan</b> on a big table: reading every row. Often means a missing index.</li><li><b>Index Scan</b>: using an index. Good.</li><li>Look at <b>actual time</b> and <b>rows</b>.</li></ul>
<p>Common slow patterns: a query per row in a loop (N+1), <code>OFFSET 100000</code>, functions on indexed columns in WHERE.</p>`,
  x: { q: 'Which plan node reads every row of a table? (two words)', a: ['seq scan', 'sequential scan'], h: 'Seq ...' } },

{ id: 'scale', t: 'Partitioning and Connection Pools',
  b: `<ul><li><b>Partitioning</b> splits a huge table into smaller ones (for example by month). Old partitions can be dropped instantly for retention.</li><li>A <b>connection pool</b> keeps a few open connections and reuses them. Opening a connection per query is slow.</li><li>Check: pods × pool size must stay under Postgres <code>max_connections</code>.</li></ul>`,
  x: { q: '6 pods with a pool of 20 each open how many connections at most?', a: ['120'], h: '6 × 20' } }
]},

/* =================== TYPEORM =================== */
{ id: 'typeorm', name: 'TypeORM', level: 'int', blurb: 'Entities, repositories, query builder, raw SQL and transactions from TypeScript.', lessons: [
{ id: 'entities', t: 'Entities',
  b: `<p>An <b>ORM</b> maps tables to classes. In TypeORM a table is an <b>entity</b>.</p>`,
  ex: { l: 'ts', c: `
@Entity({ name: 'prj_custom_list' })
export class CustomListEntity {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() name!: string;
  @Column() projectId!: string;
  @Column({ type: 'text', nullable: true }) description!: string | null;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
}` },
  x: { q: 'Which decorator marks a class as a table?', a: ['@Entity', '@Entity()', 'entity'], h: '@E...' } },

{ id: 'repository', t: 'Repositories',
  b: `<p>A <b>repository</b> gives you common operations without SQL: <code>find</code>, <code>findOne</code>, <code>create</code>, <code>save</code>, <code>delete</code>.</p>`,
  ex: { l: 'ts', c: `
const existing = await this.repo.findOne({ where: { projectId, name } });
if (existing) throw new ConflictException({ code: 'LIST_EXISTS', message: 'A list with this name already exists.' });

const list = this.repo.create({ name, projectId });
return this.repo.save(list);` },
  x: { q: 'Which repository method writes an entity to the database?', a: ['save', 'save()'], h: 's...' } },

{ id: 'querybuilder', t: 'Query Builder and Raw SQL',
  b: `<p>For complex queries, use the <b>QueryBuilder</b> or raw SQL. Always pass values as <b>parameters</b>, never by joining strings.</p>`,
  ex: { l: 'ts', c: `
// Query builder
const rows = await this.repo.createQueryBuilder('l')
  .where('l.projectId = :projectId', { projectId })
  .andWhere('l.name ILIKE :q', { q: '%' + q + '%' })
  .orderBy('l.createdAt', 'DESC')
  .limit(20)
  .getMany();

// Raw SQL with placeholders
const [row] = await this.dataSource.query(
  'SELECT * FROM task WHERE id = $1 AND "tenantId" = $2 LIMIT 1',
  [id, tenantId],
);` },
  x: { q: 'In raw Postgres SQL, what is the first parameter placeholder?', a: ['$1'], h: 'Dollar one.' } },

{ id: 'transactions', t: 'Transactions in TypeORM',
  b: `<p>Use <code>dataSource.transaction()</code>. Every write must use the <code>manager</code> it gives you, or it will be outside the transaction.</p>`,
  ex: { l: 'ts', c: `
await this.dataSource.transaction(async (manager) => {
  const list = await manager.save(CustomListEntity, { name, projectId });
  await manager.insert(CustomListItemEntity, items.map(v => ({ listId: list.id, value: v })));
});
// publish events only AFTER this line, when the commit succeeded` },
  x: { q: 'Inside a TypeORM transaction, which object must every write use?', a: ['manager', 'the manager', 'entitymanager'], h: 'The callback argument.' } }
]},

/* =================== RABBITMQ =================== */
{ id: 'rabbitmq', name: 'RabbitMQ', level: 'adv', blurb: 'Messaging: exchanges, queues, acks, dead letters, idempotent consumers, cron leases.', lessons: [
{ id: 'why', t: 'Why Message Queues',
  b: `<p>A <b>message queue</b> lets one part of a system hand work to another without waiting.</p>
<ul><li><b>Decoupling</b>: the sender doesn't need to know who handles it.</li><li><b>Buffering</b>: bursts of work wait safely in the queue.</li><li><b>Reliability</b>: if the consumer is down, messages wait until it comes back.</li></ul>
<div class="life"><b>Real-life example</b><p>A restaurant's order rail. Waiters pin tickets; cooks take them when ready. Waiters never wait at the stove.</p></div>`,
  x: { q: 'What is the program that reads messages from a queue called?', a: ['consumer', 'a consumer'], h: 'It consumes.' } },

{ id: 'exchanges', t: 'Exchanges, Queues and Routing Keys',
  b: `<ul><li>A <b>producer</b> publishes a message to an <b>exchange</b> with a <b>routing key</b>.</li><li><b>Bindings</b> connect queues to the exchange for certain keys.</li><li>Exchange types: <b>direct</b> (exact key), <b>topic</b> (patterns like <code>tasks.*</code>), <b>fanout</b> (everyone).</li></ul>
<div class="life"><b>Real-life example</b><p>A post office. The exchange is the sorting room, the routing key is the PIN code, and queues are PO boxes.</p></div>`,
  x: { q: 'Which exchange type sends a message to every bound queue?', a: ['fanout'], h: 'It fans out.' } },

{ id: 'publish-consume', t: 'Publish and Consume',
  b: `<p>Mark messages <b>persistent</b> so they survive a broker restart. Consumers declare which queue they read.</p>`,
  ex: { l: 'ts', c: `
// publish
await this.publisher.publish('audit_exchange', 'audit.list.created', { listId, tenantId, actor });

// consume (golevelup/nestjs-rabbitmq)
@RabbitSubscribe({ exchange: 'audit_exchange', routingKey: 'audit.#', queue: 'audit.log' })
async handle(msg: AuditEvent) {
  await this.audit.store(msg);
}` },
  x: { q: 'Which decorator marks a NestJS method as a RabbitMQ consumer here?', a: ['@RabbitSubscribe', 'rabbitsubscribe', '@RabbitSubscribe()'], h: '@Rabbit...' } },

{ id: 'ack-dlq', t: 'Ack, Nack and Dead Letters',
  b: `<ul><li><b>Ack</b>: "done, delete it".</li><li><b>Nack with requeue</b>: "try again".</li><li><b>Nack without requeue</b>: send to the <b>dead-letter exchange</b> and its <b>DLQ</b>.</li><li><b>Prefetch</b>: how many unacked messages a consumer holds at once.</li></ul>
<p>A <b>poison message</b> always fails. Without a DLQ it loops forever.</p>`,
  ex: { l: 'bash', c: `
bun run rabbitmq:replay-dead-letters               # dry run: show what would move
bun run rabbitmq:replay-dead-letters -- --apply    # move them back after the fix` },
  x: { q: 'What do we call the queue where repeatedly failing messages go? (3 letters)', a: ['dlq'], h: 'Dead Letter Queue.' } },

{ id: 'idempotent', t: 'Idempotent Consumers',
  b: `<p>RabbitMQ delivers <b>at least once</b>. A consumer can crash after doing the work but before the ack, so the message comes again.</p>
<ul><li>Use an upsert instead of insert.</li><li>Store processed message ids and skip repeats.</li><li>Design for out-of-order arrival: carry a version or timestamp.</li></ul>`,
  ex: { l: 'sql', c: `
INSERT INTO processed_message (id) VALUES ($1)
ON CONFLICT (id) DO NOTHING
RETURNING id;   -- no row back = already handled, skip` },
  x: { q: 'RabbitMQ guarantees delivery at least ___ (one word)', a: ['once'], h: 'Not exactly once.' } },

{ id: 'outbox', t: 'Publish After Commit and the Outbox',
  b: `<p><b>The dual-write problem:</b> you save to the database and publish a message. If one succeeds and the other fails, the system disagrees with itself.</p>
<ul><li>Never publish before the commit.</li><li><b>Transactional outbox</b>: write the event into an <code>outbox</code> table in the same transaction, and a worker publishes it afterwards.</li></ul>`,
  x: { q: 'What is the pattern of saving events in a table inside the same transaction? (two words)', a: ['transactional outbox', 'outbox', 'outbox pattern'], h: '... outbox' } },

{ id: 'cron', t: 'Scheduled Jobs and Leases',
  b: `<p>With several server copies, a plain timer runs the job on every copy. A <b>lease</b> in the database lets only one copy run it.</p>
<div class="life"><b>Real-life example</b><p>One key on a hook. Whoever takes it does the night round. If they faint, the key returns to the hook after a while.</p></div>`,
  ex: { l: 'ts', c: `
@ScheduledJob({ name: 'reports.bulk-cleanup', owner: 'data',
  schedule: '0 0 * * *', misfire: 'run-once', timeoutMs: 30 * 60_000 })
async cleanup() { /* runs on exactly one replica at midnight */ }` },
  x: { q: 'In cron syntax, what does 0 0 * * * mean? (one word, a time)', a: ['midnight', 'daily at midnight'], h: 'Hour 0, minute 0.' } }
]},

/* =================== REDIS =================== */
{ id: 'redis', name: 'Redis', level: 'adv', blurb: 'In-memory data: caching, TTLs, sorted-set schedulers and locks.', lessons: [
{ id: 'intro', t: 'Redis Introduction',
  b: `<p><b>Redis</b> is an in-memory key-value store. Reads and writes take microseconds.</p>
<ul><li>Great for caches, counters, rate limits, queues, locks and leaderboards.</li><li>Not your main database: memory is limited, and persistence is weaker than Postgres.</li></ul>`,
  ex: { l: 'bash', c: `
docker exec -it app-redis redis-cli -a "<password from your .env>"
SET greeting "hello"
GET greeting
INCR page:views` },
  x: { q: 'Where does Redis keep its data while running: memory or disk?', a: ['memory', 'in memory', 'ram'], h: 'That is why it is fast.' } },

{ id: 'types', t: 'Data Types',
  b: `<div class="tw"><table><tr><th>Type</th><th>Use</th></tr><tr><td>String</td><td>Cache values, counters</td></tr><tr><td>Hash</td><td>An object's fields</td></tr><tr><td>List</td><td>Simple queues</td></tr><tr><td>Set</td><td>Unique members</td></tr><tr><td>Sorted set</td><td>Members ordered by score: timers, rankings</td></tr></table></div>`,
  x: { q: 'Which Redis type keeps members ordered by a score? (two words)', a: ['sorted set', 'zset'], h: 'sorted ...' } },

{ id: 'cache', t: 'Caching and TTL',
  b: `<p><b>Cache-aside</b>: read from the cache; on a miss, read the database and store the result with a <b>TTL</b> (time to live).</p>
<ul><li>Always set a TTL, or stale data lives forever.</li><li>Delete or update the cache when the data changes.</li><li>Include the tenant in the key: <code>tenant:42:list:7</code>.</li></ul>`,
  ex: { l: 'ts', c: `
const key = 'tenant:' + tenantId + ':list:' + id;
const hit = await redis.get(key);
if (hit) return JSON.parse(hit);
const list = await repo.findOne({ where: { id, tenantId } });
await redis.set(key, JSON.stringify(list), 'EX', 300);   // 5 minutes
return list;` },
  x: { q: 'What do we call the expiry time on a cached key? (3 letters)', a: ['ttl'], h: 'Time To Live.' } },

{ id: 'scheduler', t: 'Sorted Sets as a Scheduler',
  b: `<p>Store each timer as a member with its due time as the score. Every tick, take everything with score ≤ now.</p>
<p>Taking must be <b>atomic</b> (check and remove in one step), or two workers grab the same timer. A small <b>Lua script</b> runs inside Redis atomically.</p>`,
  ex: { l: 'bash', c: `
ZADD timers 1764763200 "task:42:remind"
ZRANGEBYSCORE timers -inf 1764763260     # what is due now?` },
  x: { q: 'Which language runs atomic scripts inside Redis?', a: ['lua'], h: 'Three letters, Portuguese for moon.' } },

{ id: 'locks', t: 'Locks and Rate Limits',
  b: `<ul><li><b>Lock</b>: <code>SET lock:job value NX PX 30000</code> sets the key only if it doesn't exist, with a 30-second expiry. Whoever succeeds holds the lock.</li><li><b>Rate limit</b>: <code>INCR</code> a counter per user per minute with a TTL; reject when it is too high.</li></ul>`,
  x: { q: 'Which SET option means "only if the key does not exist"?', a: ['nx'], h: 'Not eXists.' } }
]},

/* =================== SECURITY =================== */
{ id: 'security', name: 'Security & Auth', level: 'adv', blurb: 'Login, sessions, JWT, OIDC, permissions, tenant isolation and OWASP risks.', lessons: [
{ id: 'authn-authz', t: 'Authentication vs Authorisation',
  b: `<ul><li><b>Authentication</b>: who are you?</li><li><b>Authorisation</b>: what may you do?</li><li><b>Tenant isolation</b>: is this your organisation's data?</li></ul>
<div class="life"><b>Real-life example</b><p>An office tower. Your ID card proves who you are, opens only certain floors, and never opens another company's office.</p></div>`,
  x: { q: 'Which one answers "what may you do?"', a: ['authorisation', 'authorization', 'authz'], h: 'Author...' } },

{ id: 'sessions', t: 'Sessions and Cookies',
  b: `<p>After login, the server stores a <b>session</b> and gives the browser a cookie with the session id.</p>
<ul><li><code>HttpOnly</code>: JavaScript can't read it (protects against XSS theft).</li><li><code>Secure</code>: only over HTTPS.</li><li><code>SameSite</code>: limits cross-site sending (helps against CSRF).</li></ul>`,
  x: { q: 'Which cookie flag means HTTPS only?', a: ['secure'], h: 'S...' } },

{ id: 'jwt', t: 'JWT',
  b: `<p>A <b>JSON Web Token</b> has three base64 parts: header.payload.signature. The signature proves nobody changed the payload.</p>
<ul><li>Anyone can <b>read</b> a JWT payload. Never put secrets in it.</li><li>Always <b>verify</b> the signature and expiry.</li><li>Keep lifetimes short.</li></ul>`,
  ex: { l: 'ts', c: `
const token = jwt.sign({ iss: 'api-gateway' }, process.env.INTERNAL_SERVICE_SECRET!, { algorithm: 'HS256', expiresIn: 60 });
const claims = jwt.verify(token, process.env.INTERNAL_SERVICE_SECRET!, { algorithms: ['HS256'] });` },
  x: { q: 'How many dot-separated parts does a JWT have?', a: ['3', 'three'], h: 'header.payload.signature' } },

{ id: 'oidc', t: 'OAuth 2 and OpenID Connect',
  b: `<p><b>OAuth 2</b> lets an app get access tokens. <b>OpenID Connect (OIDC)</b> adds login: who the user is.</p>
<ol><li>The app redirects the user to the identity provider.</li><li>The user logs in there.</li><li>The provider redirects back with a code.</li><li>The server swaps the code for tokens and creates a session.</li></ol>`,
  x: { q: 'Which protocol adds login (identity) on top of OAuth 2? (4 letters)', a: ['oidc', 'openid connect'], h: 'OpenID Connect.' } },

{ id: 'rbac', t: 'RBAC and Permissions',
  b: `<p><b>Role-based access control</b>: users get roles; roles hold permissions like <code>processes:create</code>. Each route declares what it needs.</p>
<p>The frontend can hide buttons, but only the backend enforces. Anyone can call an API with curl.</p>`,
  x: { q: 'Is hiding a button in Angular real security? (yes/no)', a: ['no'], h: 'curl doesn\'t see your UI.' } },

{ id: 'tenancy', t: 'Multi-Tenancy',
  b: `<p>Many customers (tenants) share one system. Every read and write must be scoped to the caller's tenant.</p>
<ul><li>Take the tenant from the verified session, never from the request body.</li><li>Filter every query by tenant.</li><li>Test with a user from another tenant: expect 403 or 404.</li></ul>`,
  x: { q: 'Where should the tenant id come from: the request body or the session?', a: ['session', 'the session'], h: 'Never trust the body.' } },

{ id: 'owasp', t: 'Common Attacks (OWASP)',
  b: `<div class="tw"><table><tr><th>Attack</th><th>Defence</th></tr>
<tr><td>SQL injection</td><td>Parameters (<code>$1</code>), never string concatenation</td></tr>
<tr><td>XSS (script injection)</td><td>Angular escapes by default; avoid <code>innerHTML</code> with user data</td></tr>
<tr><td>Broken access control / IDOR</td><td>Permission + tenant check on every route</td></tr>
<tr><td>SSRF</td><td>Allow-list outgoing URLs; never fetch a user-given URL blindly</td></tr>
<tr><td>Secrets in code or images</td><td>Env vars, secret stores, BuildKit secret mounts</td></tr>
<tr><td>Mass assignment</td><td>DTO whitelist</td></tr></table></div>`,
  x: { q: 'What is the main defence against SQL injection? (one word)', a: ['parameters', 'parameterized queries', 'placeholders', 'parameterised queries'], h: '$1, $2 ...' } }
]}
]}]);

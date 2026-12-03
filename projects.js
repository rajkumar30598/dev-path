window.SCHOOL_TRACKS = (window.SCHOOL_TRACKS || []).concat([{
id: 'proj', name: 'Build It Yourself', topics: [
{ id: 'taskapp', name: 'Task Tracker: Task Tracker', level: 'adv', blurb: 'Build one app end to end: Postgres, NestJS API, Angular UI, RabbitMQ worker, Docker, CI and Kubernetes.', lessons: [

{ id: 'plan', t: 'Lesson 1 · The Plan',
  b: `<p>You will build a small task tracker, the same shape as a real business platform but tiny, and take it all the way to Kubernetes. Every command and file is here. Copy them exactly.</p>
<div class="tw"><table><tr><th>Piece</th><th>Technology</th><th>Port</th></tr>
<tr><td>Database</td><td>PostgreSQL 16 in Docker</td><td>5432</td></tr>
<tr><td>API</td><td>NestJS + TypeORM</td><td>3000</td></tr>
<tr><td>Web</td><td>Angular, served by nginx in production</td><td>4200 (dev), 8080 (Docker)</td></tr>
<tr><td>Worker</td><td>Node + RabbitMQ</td><td>5672, UI 15672</td></tr>
<tr><td>CI</td><td>GitHub Actions</td><td></td></tr>
<tr><td>Cluster</td><td>Kubernetes on your laptop (kind)</td><td></td></tr></table></div>
<h3>Features</h3><ul><li>List tasks, add a task, tick it done, delete it.</li><li>When a task is created, a background worker "sends a notification" (prints it).</li></ul>
<h3>Before you start</h3><p>Finish <a href="#setup-what">Install Your Toolkit</a>. You need Node, Docker Desktop and git. This project uses plain <code>npm</code>, which comes with Node.</p>
<pre><code>mkdir -p ~/code/tasks && cd ~/code/tasks
git init</code></pre>
<div class="step-box"><b>Tested</b><p>Lessons 2–7 were run end to end on 3 Dec 2026 with Node 24, the NestJS CLI 12, Angular 22 and Docker 29: build, unit tests, API against Postgres, Angular build, the RabbitMQ worker and the full Docker Compose stack all worked. Lessons 8–10 (CI and Kubernetes) were not run. Tool versions change: if a generated file looks different from this page, keep the generated setup and adapt the code.</p></div>
<p>Final folder layout:</p>
<pre><code>tasks/
  docker-compose.yml
  api/        NestJS backend
  web/        Angular frontend
  worker/     RabbitMQ consumer
  k8s/        Kubernetes files
  .github/workflows/ci.yml</code></pre>` },

{ id: 'db', t: 'Lesson 2 · Start the Database',
  b: `<p>Create <code>docker-compose.yml</code> in the <code>tasks</code> folder:</p>
<pre><code>services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: app
      POSTGRES_DB: tasks
    ports: ["5432:5432"]
    volumes: [dbdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d tasks"]
      interval: 5s
      retries: 10
volumes:
  dbdata: {}</code></pre>
<p>Start it and connect:</p>
<pre><code>docker compose up -d db
docker compose ps                       # wait for "healthy"
docker compose exec db psql -U app -d tasks -c "select now();"</code></pre>
<p>The password <code>app</code> is for your laptop only. Real environments use secrets (Lesson 9).</p>` },

{ id: 'api', t: 'Lesson 3 · Build the API',
  b: `<h3>Create the project</h3>
<pre><code>cd ~/code/tasks
npx @nestjs/cli new api --package-manager npm --skip-git
cd api
npm install @nestjs/typeorm typeorm pg class-validator class-transformer</code></pre>
<div class="step-box"><b>Important: ES modules</b><p>Current NestJS projects are ES modules. Relative imports must end in <code>.js</code> (even though the files are <code>.ts</code>), exactly as in the code below. Without it the build fails with "Cannot find module". Tests use Vitest.</p></div>
<h3>src/tasks/task.entity.ts</h3>
<pre><code>import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('task')
export class Task {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column() title!: string;
  @Column({ default: false }) done!: boolean;
  @CreateDateColumn({ type: 'timestamptz' }) createdAt!: Date;
}</code></pre>
<h3>src/tasks/task.dto.ts</h3>
<pre><code>import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @IsString() @IsNotEmpty() @MaxLength(200) title!: string;
}

export class UpdateTaskDto {
  @IsOptional() @IsString() @IsNotEmpty() @MaxLength(200) title?: string;
  @IsOptional() @IsBoolean() done?: boolean;
}</code></pre>
<h3>src/tasks/tasks.service.ts</h3>
<pre><code>import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity.js';
import { CreateTaskDto, UpdateTaskDto } from './task.dto.js';

@Injectable()
export class TasksService {
  constructor(@InjectRepository(Task) private readonly repo: Repository&lt;Task&gt;) {}

  findAll() {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  create(dto: CreateTaskDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async update(id: string, dto: UpdateTaskDto) {
    const task = await this.repo.findOne({ where: { id } });
    if (!task) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    if (dto.title !== undefined) task.title = dto.title;   // copy only fields that were sent
    if (dto.done !== undefined) task.done = dto.done;
    return this.repo.save(task);
  }

  async remove(id: string) {
    const result = await this.repo.delete(id);
    if (!result.affected) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
  }
}</code></pre>
<h3>src/tasks/tasks.controller.ts</h3>
<pre><code>import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto, UpdateTaskDto } from './task.dto.js';

@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get() findAll() { return this.tasks.findAll(); }

  @Post() create(@Body() dto: CreateTaskDto) { return this.tasks.create(dto); }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateTaskDto) {
    return this.tasks.update(id, dto);
  }

  @Delete(':id') @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) { return this.tasks.remove(id); }
}</code></pre>
<h3>src/tasks/tasks.module.ts</h3>
<pre><code>import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './task.entity.js';
import { TasksController } from './tasks.controller.js';
import { TasksService } from './tasks.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Task])],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {}</code></pre>
<h3>Replace src/app.controller.ts (a health endpoint)</h3>
<pre><code>import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('health') health() { return { status: 'ok' }; }
}</code></pre>
<p>Delete <code>src/app.service.ts</code> and <code>src/app.controller.spec.ts</code>; we no longer use them. (Also delete <code>test/app.e2e-spec.ts</code>, which tests the removed hello-world route.)</p>
<h3>Replace src/app.module.ts</h3>
<pre><code>import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { TasksModule } from './tasks/tasks.module.js';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      username: process.env.DB_USER ?? 'app',
      password: process.env.DB_PASSWORD ?? 'app',   // local learning only
      database: process.env.DB_NAME ?? 'tasks',
      autoLoadEntities: true,
      synchronize: true,   // creates tables automatically. Learning only: real apps use migrations.
    }),
    TasksModule,
  ],
  controllers: [AppController],
})
export class AppModule {}</code></pre>
<h3>Replace src/main.ts</h3>
<pre><code>import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableShutdownHooks();
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}
bootstrap();</code></pre>
<h3>Run and try it</h3>
<pre><code>npm run start:dev
# in another terminal:
curl localhost:3000/api/health
curl -X POST localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":"Buy milk"}'
curl localhost:3000/api/tasks
curl -X POST localhost:3000/api/tasks -H 'Content-Type: application/json' -d '{"title":""}'   # 400: validation</code></pre>
<p>What you used: modules, controllers, services, DI, DTO validation, TypeORM, structured 404 errors, a health route.</p>
<div class="mistake"><b>Why the update copies fields one by one</b><p>With validation's <code>transform: true</code>, every field declared on the DTO exists on the object, even ones the client didn't send (as <code>undefined</code>). <code>Object.assign(task, dto)</code> would then wipe the title when only <code>done</code> is sent. Copy only the fields that are present.</p></div>` },

{ id: 'tests', t: 'Lesson 4 · Test the API',
  b: `<p>Create <code>src/tasks/tasks.service.spec.ts</code>:</p>
<pre><code>import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Task } from './task.entity.js';
import { TasksService } from './tasks.service.js';

describe('TasksService', () => {
  let service: TasksService;
  const repo = {
    find: vi.fn(),
    create: vi.fn((x) => x),
    save: vi.fn(async (x) => ({ id: '1', done: false, ...x })),
    findOne: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [TasksService, { provide: getRepositoryToken(Task), useValue: repo }],
    }).compile();
    service = moduleRef.get(TasksService);
  });

  it('creates a task', async () => {
    const task = await service.create({ title: 'Buy milk' });
    expect(task.title).toBe('Buy milk');
    expect(repo.save).toHaveBeenCalled();
  });

  it('returns 404 when updating a missing task', async () => {
    repo.findOne.mockResolvedValue(null);
    await expect(service.update('x', { done: true })).rejects.toThrow(NotFoundException);
  });

  it('returns 404 when deleting a missing task', async () => {
    repo.delete.mockResolvedValue({ affected: 0 });
    await expect(service.remove('x')).rejects.toThrow(NotFoundException);
  });
});</code></pre>
<pre><code>npm test      # runs Vitest: 3 tests should pass</code></pre>
<p><code>vi</code> is Vitest's mocking helper; it is available globally in the generated project. Now break the service on purpose (remove the <code>if (!task)</code> line) and run the tests again. One must turn red. That proves the test is useful.</p>` },

{ id: 'web', t: 'Lesson 5 · Build the Frontend',
  b: `<h3>Create the project</h3>
<pre><code>cd ~/code/tasks
npx @angular/cli new web --style=css --routing=false --ssr=false --skip-git
cd web</code></pre>
<h3>src/app/app.config.ts: add HttpClient</h3>
<pre><code>import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient()],
};</code></pre>
<p>Keep any providers your generated file already has, and add <code>provideHttpClient()</code>.</p>
<h3>src/app/task.service.ts</h3>
<pre><code>import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface Task { id: string; title: string; done: boolean; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  list() { return this.http.get&lt;Task[]&gt;('/api/tasks'); }
  create(title: string) { return this.http.post&lt;Task&gt;('/api/tasks', { title }); }
  toggle(t: Task) { return this.http.patch&lt;Task&gt;('/api/tasks/' + t.id, { done: !t.done }); }
  remove(id: string) { return this.http.delete&lt;void&gt;('/api/tasks/' + id); }
}</code></pre>
<h3>Replace the root component</h3>
<p>Newer Angular names it <code>src/app/app.ts</code> with class <code>App</code>; older versions use <code>app.component.ts</code> with <code>AppComponent</code>. Replace the file's contents and keep your class name. Delete the matching <code>.html</code>/<code>.css</code>/<code>.spec.ts</code> files next to it.</p>
<pre><code>import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task, TaskService } from './task.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  template: \`
    &lt;main style="max-width:520px;margin:40px auto;font-family:sans-serif"&gt;
      &lt;h1&gt;Tasks&lt;/h1&gt;
      &lt;form (ngSubmit)="add()"&gt;
        &lt;label for="title"&gt;New task&lt;/label&gt;
        &lt;input id="title" name="title" [(ngModel)]="title" maxlength="200" placeholder="What needs doing?"&gt;
        &lt;button type="submit"&gt;Add&lt;/button&gt;
      &lt;/form&gt;
      @if (error()) { &lt;p style="color:#b03a2e"&gt;{{ error() }}&lt;/p&gt; }
      &lt;ul&gt;
        @for (t of tasks(); track t.id) {
          &lt;li&gt;
            &lt;label&gt;&lt;input type="checkbox" [checked]="t.done" (change)="toggle(t)"&gt; {{ t.title }}&lt;/label&gt;
            &lt;button type="button" (click)="remove(t)"&gt;Delete&lt;/button&gt;
          &lt;/li&gt;
        } @empty { &lt;li&gt;No tasks yet.&lt;/li&gt; }
      &lt;/ul&gt;
    &lt;/main&gt;
  \`,
})
export class App {
  private api = inject(TaskService);
  tasks = signal&lt;Task[]&gt;([]);
  error = signal('');
  title = '';

  constructor() { this.load(); }

  load() {
    this.api.list().subscribe({
      next: (list) =&gt; this.tasks.set(list),
      error: () =&gt; this.error.set('Could not load tasks. Is the API running?'),
    });
  }

  add() {
    const title = this.title.trim();
    if (!title) return;
    this.api.create(title).subscribe({
      next: (t) =&gt; { this.tasks.update((l) =&gt; [t, ...l]); this.title = ''; this.error.set(''); },
      error: () =&gt; this.error.set('Could not save the task.'),
    });
  }

  toggle(t: Task) {
    this.api.toggle(t).subscribe((u) =&gt; this.tasks.update((l) =&gt; l.map((x) =&gt; (x.id === u.id ? u : x))));
  }

  remove(t: Task) {
    this.api.remove(t.id).subscribe(() =&gt; this.tasks.update((l) =&gt; l.filter((x) =&gt; x.id !== t.id)));
  }
}</code></pre>
<h3>proxy.conf.json (in the web folder)</h3>
<pre><code>{ "/api": { "target": "http://localhost:3000", "secure": false } }</code></pre>
<h3>Run it</h3>
<pre><code>npx ng serve --proxy-config proxy.conf.json</code></pre>
<p>Open <code>http://localhost:4200</code> with the API still running. Add, tick and delete tasks. Watch the calls in DevTools → Network.</p>
<p>What you used: standalone components, signals, @if/@for, a service with HttpClient, error handling, a dev proxy.</p>` },

{ id: 'worker', t: 'Lesson 6 · Add a Background Worker',
  b: `<p>When a task is created, the API publishes a message; a separate worker reacts to it. This is how real platforms run heavy work outside requests.</p>
<h3>Add RabbitMQ to docker-compose.yml (under services)</h3>
<pre><code>  mq:
    image: rabbitmq:3.13-management
    environment:
      RABBITMQ_DEFAULT_USER: app
      RABBITMQ_DEFAULT_PASS: app
    ports: ["5672:5672", "15672:15672"]
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 5s
      retries: 20</code></pre>
<pre><code>docker compose up -d mq      # UI: http://localhost:15672  (app / app)</code></pre>
<p>If another RabbitMQ is already running on your machine, ports 5672 and 15672 are taken: stop it with <code>just infra-down</code> first, or map different host ports such as <code>"5673:5672"</code>.</p>
<h3>API: publish an event</h3>
<pre><code>cd api && npm install amqplib && npm install -D @types/amqplib</code></pre>
<p>Create <code>src/events.ts</code>:</p>
<pre><code>import * as amqp from 'amqplib';

let channel: amqp.Channel | undefined;

export async function publish(routingKey: string, data: unknown): Promise&lt;boolean&gt; {
  try {
    if (!channel) {
      const conn = await amqp.connect(process.env.AMQP_URL ?? 'amqp://app:app@localhost:5672');
      channel = await conn.createChannel();
      await channel.assertExchange('tasks', 'topic', { durable: true });
    }
    return channel.publish('tasks', routingKey, Buffer.from(JSON.stringify(data)), { persistent: true });
  } catch (err) {
    console.error('Publish failed', err);
    channel = undefined;
    return false;
  }
}</code></pre>
<p>In <code>tasks.service.ts</code>, publish <b>after</b> the save succeeds:</p>
<pre><code>import { publish } from '../events.js';
// ...
async create(dto: CreateTaskDto) {
  const task = await this.repo.save(this.repo.create(dto));
  void publish('task.created', { id: task.id, title: task.title });
  return task;
}</code></pre>
<h3>The worker</h3>
<pre><code>mkdir -p ~/code/tasks/worker && cd ~/code/tasks/worker
npm init -y && npm install amqplib</code></pre>
<p>Create <code>worker/index.js</code>:</p>
<pre><code>const amqp = require('amqplib');

async function main() {
  const conn = await amqp.connect(process.env.AMQP_URL || 'amqp://app:app@localhost:5672');
  const ch = await conn.createChannel();
  await ch.assertExchange('tasks', 'topic', { durable: true });
  const q = await ch.assertQueue('task-notifications', { durable: true });
  await ch.bindQueue(q.queue, 'tasks', 'task.*');
  ch.prefetch(10);
  console.log('Worker waiting for messages');

  ch.consume(q.queue, (msg) =&gt; {
    if (!msg) return;
    try {
      const data = JSON.parse(msg.content.toString());
      console.log('Notify team:', msg.fields.routingKey, data.title);
      ch.ack(msg);
    } catch (err) {
      console.error('Bad message', err);
      ch.nack(msg, false, false);   // don't requeue a broken message forever
    }
  });

  process.on('SIGTERM', async () =&gt; { await ch.close(); await conn.close(); process.exit(0); });
}

main().catch((err) =&gt; { console.error(err); process.exit(1); });</code></pre>
<pre><code>node index.js</code></pre>
<p>Create a task in the browser. The worker prints "Notify team: task.created …". Stop the worker, create two tasks, start it again: the messages were waiting in the queue. That is the reliability a queue gives you.</p>` },

{ id: 'docker', t: 'Lesson 7 · Put Everything in Containers',
  b: `<h3>api/Dockerfile</h3>
<pre><code>FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]</code></pre>
<h3>web/nginx.conf</h3>
<pre><code>server {
  listen 80;
  root /usr/share/nginx/html;

  location /api/ {
    proxy_pass http://api:3000;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}</code></pre>
<h3>web/Dockerfile</h3>
<pre><code>FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration production

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/web/browser /usr/share/nginx/html
EXPOSE 80</code></pre>
<p>If your Angular version outputs to <code>dist/web</code> without <code>browser</code>, adjust that path.</p>
<h3>worker/Dockerfile</h3>
<pre><code>FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY index.js ./
USER node
CMD ["node", "index.js"]</code></pre>
<p>Add a <code>.dockerignore</code> with <code>node_modules</code> and <code>dist</code> in each of the three folders.</p>
<h3>Add the services to docker-compose.yml</h3>
<pre><code>  api:
    build: ./api
    environment:
      DB_HOST: db
      DB_USER: app
      DB_PASSWORD: app
      DB_NAME: tasks
      AMQP_URL: amqp://app:app@mq:5672
    depends_on:
      db: { condition: service_healthy }
      mq: { condition: service_healthy }
  worker:
    build: ./worker
    environment:
      AMQP_URL: amqp://app:app@mq:5672
    depends_on:
      mq: { condition: service_healthy }
    restart: on-failure
  web:
    build: ./web
    ports: ["8080:80"]
    depends_on: [api]</code></pre>
<pre><code>cd ~/code/tasks
docker compose up --build</code></pre>
<p>Open <code>http://localhost:8080</code>. Everything now runs in containers: the same way it will run in the cloud. Notice the containers talk by name (<code>db</code>, <code>mq</code>, <code>api</code>), not <code>localhost</code>.</p>
<div class="mistake"><b>Why the healthchecks matter</b><p>RabbitMQ needs 10–15 seconds to start. Without <code>condition: service_healthy</code>, the worker crash-loops and the API's first events are lost because it publishes before RabbitMQ is ready. Waiting for health fixes both.</p></div>` },

{ id: 'ci', t: 'Lesson 8 · Continuous Integration',
  b: `<p>Push the project to a GitHub repository, then create <code>.github/workflows/ci.yml</code>:</p>
<pre><code>name: ci
on: [push, pull_request]

jobs:
  api:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: api } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm, cache-dependency-path: api/package-lock.json }
      - run: npm ci
      - run: npm test
      - run: npm run build

  web:
    runs-on: ubuntu-latest
    defaults: { run: { working-directory: web } }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm, cache-dependency-path: web/package-lock.json }
      - run: npm ci
      - run: npx ng build --configuration production

  images:
    needs: [api, web]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t tasks-api:\${{ github.sha }} ./api
      - run: docker build -t tasks-web:\${{ github.sha }} ./web
      - run: docker build -t tasks-worker:\${{ github.sha }} ./worker</code></pre>
<p>Every push now installs, tests and builds. A broken test turns the run red and blocks the pull request. Images are tagged with the commit hash, so each one is traceable.</p>
<p><b>The same in Jenkins</b> (common in larger companies): each <code>job</code> becomes a <code>stage</code> with <code>sh</code> steps in a Jenkinsfile. The ideas are identical.</p>
<p><b>Next step in real life:</b> push the images to a registry (Docker Hub, ACR) with <code>docker push</code>, using registry credentials stored as CI secrets.</p>` },

{ id: 'k8s', t: 'Lesson 9 · Deploy to Kubernetes',
  b: `<h3>Create a cluster on your laptop</h3>
<pre><code>brew install kind kubectl          # Windows/WSL: see kind.sigs.k8s.io
kind create cluster --name tasks
kubectl get nodes</code></pre>
<h3>Build and load images</h3>
<pre><code>cd ~/code/tasks
docker build -t tasks-api:1 ./api
docker build -t tasks-web:1 ./web
docker build -t tasks-worker:1 ./worker
kind load docker-image tasks-api:1 tasks-web:1 tasks-worker:1 --name tasks</code></pre>
<h3>k8s/db.yaml</h3>
<pre><code>apiVersion: v1
kind: Secret
metadata: { name: app-secrets }
stringData:
  db-password: app
  amqp-url: amqp://app:app@mq:5672
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: db }
spec:
  replicas: 1
  selector: { matchLabels: { app: db } }
  template:
    metadata: { labels: { app: db } }
    spec:
      containers:
        - name: postgres
          image: postgres:16
          env:
            - { name: POSTGRES_USER, value: app }
            - { name: POSTGRES_DB, value: tasks }
            - name: POSTGRES_PASSWORD
              valueFrom: { secretKeyRef: { name: app-secrets, key: db-password } }
          ports: [{ containerPort: 5432 }]
---
apiVersion: v1
kind: Service
metadata: { name: db }
spec: { selector: { app: db }, ports: [{ port: 5432 }] }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: mq }
spec:
  replicas: 1
  selector: { matchLabels: { app: mq } }
  template:
    metadata: { labels: { app: mq } }
    spec:
      containers:
        - name: rabbitmq
          image: rabbitmq:3.13-management
          env:
            - { name: RABBITMQ_DEFAULT_USER, value: app }
            - { name: RABBITMQ_DEFAULT_PASS, value: app }
          ports: [{ containerPort: 5672 }]
---
apiVersion: v1
kind: Service
metadata: { name: mq }
spec: { selector: { app: mq }, ports: [{ port: 5672 }] }</code></pre>
<p>This database keeps data only while the pod lives. Real clusters use a managed database or a PersistentVolumeClaim.</p>
<h3>k8s/app.yaml</h3>
<pre><code>apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 1
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: tasks-api:1
          ports: [{ containerPort: 3000 }]
          env:
            - { name: DB_HOST, value: db }
            - { name: DB_USER, value: app }
            - { name: DB_NAME, value: tasks }
            - name: DB_PASSWORD
              valueFrom: { secretKeyRef: { name: app-secrets, key: db-password } }
            - name: AMQP_URL
              valueFrom: { secretKeyRef: { name: app-secrets, key: amqp-url } }
          readinessProbe: { httpGet: { path: /api/health, port: 3000 }, periodSeconds: 5 }
          livenessProbe: { httpGet: { path: /api/health, port: 3000 }, initialDelaySeconds: 15, periodSeconds: 10 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: api }
spec: { selector: { app: api }, ports: [{ port: 3000 }] }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      containers:
        - name: worker
          image: tasks-worker:1
          env:
            - name: AMQP_URL
              valueFrom: { secretKeyRef: { name: app-secrets, key: amqp-url } }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 1
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: tasks-web:1
          ports: [{ containerPort: 80 }]
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec: { selector: { app: web }, ports: [{ port: 80 }] }</code></pre>
<h3>Deploy and open it</h3>
<pre><code>kubectl apply -f k8s/db.yaml
kubectl apply -f k8s/app.yaml
kubectl get pods -w                       # wait until all are Running and READY 1/1 (Ctrl+C to stop watching)
kubectl port-forward svc/web 8080:80      # then open http://localhost:8080</code></pre>
<p>If the api or worker starts before the database or RabbitMQ is ready, it may restart once or twice. That is Kubernetes healing it. Watch <code>RESTARTS</code> settle.</p>` },

{ id: 'operate', t: 'Lesson 10 · Operate It',
  b: `<p>Now practise what DevOps engineers do every day.</p>
<h3>Read logs</h3>
<pre><code>kubectl logs deploy/api --tail=50
kubectl logs deploy/worker -f              # create a task in the browser and watch</code></pre>
<h3>Scale</h3>
<pre><code>kubectl scale deploy/api --replicas=3
kubectl get pods -l app=api</code></pre>
<h3>Self-healing</h3>
<pre><code>kubectl delete pod -l app=api --wait=false
kubectl get pods -w                        # new pods appear by themselves</code></pre>
<h3>Release a new version, then roll back</h3>
<p>Change something visible (for example the page title in the web component), then:</p>
<pre><code>docker build -t tasks-web:2 ./web
kind load docker-image tasks-web:2 --name tasks
kubectl set image deploy/web web=tasks-web:2
kubectl rollout status deploy/web
kubectl rollout undo deploy/web            # back to version 1</code></pre>
<h3>Break it on purpose (and fix it)</h3>
<ol class="flow"><li><span><code>kubectl set image deploy/api api=tasks-api:does-not-exist</code>. Read <code>kubectl get pods</code>: ImagePullBackOff. The old pods keep serving. Fix with <code>kubectl rollout undo deploy/api</code>.</span></li><li><span><code>kubectl scale deploy/db --replicas=0</code>. The api's readiness may still pass, but saving fails; read the api logs. Scale back to 1.</span></li><li><span><code>kubectl scale deploy/worker --replicas=0</code>, create tasks, then scale it back to 1: queued messages are processed.</span></li></ol>
<h3>Clean up</h3>
<pre><code>kind delete cluster --name tasks
docker compose down -v</code></pre>` },

{ id: 'finish', t: 'Lesson 11 · What You Built and What Comes Next',
  b: `<h3>You built and ran, end to end</h3>
<ul><li>A PostgreSQL database in Docker.</li><li>A NestJS API with validation, structured errors, a health endpoint and unit tests.</li><li>An Angular UI with signals, a service and a dev proxy.</li><li>An event-driven worker on RabbitMQ that survives restarts.</li><li>Multi-stage Docker images and nginx serving an SPA.</li><li>A CI pipeline that tests and builds every push.</li><li>A Kubernetes deployment with secrets, probes, resources, scaling, rollout and rollback.</li></ul>
<h3>Level up next (each maps to a topic on this site)</h3>
<div class="tw"><table><tr><th>Add this</th><th>Learn it in</th></tr>
<tr><td>Replace <code>synchronize: true</code> with SQL migrations</td><td><a href="#postgres-migrations">PostgreSQL · Migrations</a></td></tr>
<tr><td>Login and per-user tasks</td><td><a href="#security-overview">Security &amp; Auth</a></td></tr>
<tr><td>A tenantId on every task and query</td><td><a href="#security-tenancy">Multi-Tenancy</a></td></tr>
<tr><td>Make the consumer idempotent and add a dead-letter queue</td><td><a href="#rabbitmq-ack-dlq">Ack, Nack and Dead Letters</a></td></tr>
<tr><td>Turn k8s/ into a Helm chart with dev and prod values</td><td><a href="#helm-overview">Helm</a></td></tr>
<tr><td>Add OpenTelemetry tracing</td><td><a href="#observability-otel">OpenTelemetry</a></td></tr>
<tr><td>A Playwright test for "add a task"</td><td><a href="#testing-e2e">End-to-End Tests</a></td></tr></table></div>
<p>Now open any real open-source project built on this stack and read its code: you will recognise every piece.</p>` }
]}
]}]);

window.SCHOOL_EXTRAS_PENDING = true;

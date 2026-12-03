window.SCHOOL_TRACKS = (window.SCHOOL_TRACKS || []).concat([{
id: 'ops', name: 'DevOps', topics: [

/* =================== LINUX =================== */
{ id: 'linux', name: 'Linux & Shell', level: 'beg', blurb: 'The terminal every server speaks: files, pipes, processes, ports and scripts.', lessons: [
{ id: 'basics', t: 'Shell Basics',
  b: `<p>The <b>shell</b> (bash, zsh) is a text interface to the computer. Servers and containers have no mouse, so this is how you work with them.</p>
<div class="tw"><table><tr><th>Command</th><th>Does</th></tr><tr><td><code>pwd</code></td><td>Where am I?</td></tr><tr><td><code>ls -la</code></td><td>List files, including hidden ones</td></tr><tr><td><code>cd path</code></td><td>Change folder</td></tr><tr><td><code>cat file</code></td><td>Print a file</td></tr><tr><td><code>less file</code></td><td>Page through a file</td></tr><tr><td><code>mkdir</code>, <code>cp</code>, <code>mv</code>, <code>rm</code></td><td>Make, copy, move, delete</td></tr></table></div>
<p><b>Careful:</b> <code>rm -rf</code> deletes without asking and there is no bin.</p>`,
  x: { q: 'Which command prints the current folder path?', a: ['pwd'], h: 'print working directory' } },

{ id: 'files', t: 'Files and Permissions',
  b: `<p><code>ls -l</code> shows permissions like <code>-rwxr-x---</code>: read, write, execute for <b>owner</b>, <b>group</b>, <b>others</b>.</p>
<ul><li><code>chmod +x script.sh</code>: make a file runnable.</li><li><code>chown</code>: change owner.</li><li>Containers should run as a normal user, not <code>root</code>.</li></ul>`,
  ex: { l: 'bash', c: `
ls -l deploy.sh
# -rw-r--r--  1 raj  staff  120 Dec  3 deploy.sh
chmod +x deploy.sh
./deploy.sh` },
  x: { q: 'Which command makes a script executable? (chmod ...)', a: ['chmod +x', 'chmod +x script.sh', 'chmod u+x'], h: 'chmod +?' } },

{ id: 'pipes', t: 'Pipes, grep and Redirects',
  b: `<ul><li><code>|</code> sends one command's output into the next.</li><li><code>grep</code> finds lines that match text. <code>-r</code> searches folders, <code>-n</code> shows line numbers, <code>-i</code> ignores case.</li><li><code>&gt;</code> writes to a file, <code>&gt;&gt;</code> appends, <code>2&gt;&amp;1</code> joins errors into normal output.</li><li><code>head</code>, <code>tail -f</code>, <code>wc -l</code>, <code>sort</code>, <code>uniq -c</code> slice and count.</li></ul>`,
  ex: { l: 'bash', c: `
grep -rn "RabbitSubscribe" libs | wc -l          # how many consumers?
docker ps | grep app                            # only this app's containers
tail -f logs/env-a/<service>.log | grep -i error  # watch errors live` },
  x: { q: 'Which symbol sends one command\'s output into another?', a: ['|', 'pipe'], h: 'A vertical bar.' } },

{ id: 'processes', t: 'Processes and Ports',
  b: `<ul><li><code>ps aux</code> / <code>top</code>: what is running.</li><li><code>kill PID</code> sends SIGTERM (polite stop); <code>kill -9 PID</code> forces it.</li><li><code>lsof -i :3000</code>: which process holds port 3000.</li><li><code>curl -i http://localhost:3000/health/ready</code>: call a service and see headers.</li></ul>`,
  ex: { l: 'bash', c: `
lsof -i :3000          # "address already in use"? find who
kill 48213             # ask it to stop
curl -i localhost:3000/health/live` },
  x: { q: 'Which command shows which process uses port 3000? (lsof ...)', a: ['lsof -i :3000', 'lsof -i:3000'], h: 'lsof -i :PORT' } },

{ id: 'env', t: 'Environment Variables',
  b: `<ul><li><code>export NAME=value</code> sets a variable for this shell and its children.</li><li><code>echo $NAME</code> prints it. <code>env</code> lists all.</li><li><code>set -a; source file.env; set +a</code> loads a whole .env file.</li><li><code>PATH</code> is the list of folders the shell searches for commands.</li></ul>`,
  ex: { l: 'bash', c: `
export LOG_LEVEL=debug
echo $LOG_LEVEL
set -a; source localdb.env; set +a   # load DB overrides, then run
just serve-core` },
  x: { q: 'Which keyword makes a variable visible to child processes?', a: ['export'], h: 'ex...' } },

{ id: 'scripts', t: 'Bash Scripting',
  b: `<p>A script is a file of commands. Start strict so errors stop it:</p>
<ul><li><code>set -euo pipefail</code>: stop on error, on unset variables, and on failures inside pipes.</li><li>Exit code <code>0</code> = success; anything else = failure. <code>$?</code> holds the last one.</li><li>Quote variables: <code>"$file"</code>.</li></ul>`,
  ex: { l: 'bash', c: `
#!/usr/bin/env bash
set -euo pipefail
for bin in node bun docker just; do
  if ! command -v "$bin" >/dev/null 2>&1; then
    echo "Missing: $bin" >&2
    exit 1
  fi
done
echo "All tools found"` },
  x: { q: 'Which exit code means success?', a: ['0', 'zero'], h: 'The smallest number.' } }
]},

/* =================== GIT =================== */
{ id: 'git', name: 'Git', level: 'beg', blurb: 'Version control: commits, branches, merge vs rebase, conflicts, hooks and PRs.', lessons: [
{ id: 'basics', t: 'Git Basics',
  b: `<p><b>Git</b> records snapshots (<b>commits</b>) of your project so you can go back, compare and work in parallel.</p>
<p>Three areas: <b>working folder</b> → <code>git add</code> → <b>staging</b> → <code>git commit</code> → <b>history</b>.</p>
<div class="life"><b>Real-life example</b><p>Saving a game. Each commit is a save point you can load again.</p></div>`,
  ex: { l: 'bash', c: `
git status
git add libs/tasks/src/modules/custom-list
git commit -m "[APP-1234] feat(project-management): add list description"
git log --oneline -5` },
  x: { q: 'Which command moves changes into the staging area?', a: ['git add'], h: 'git a..' } },

{ id: 'branches', t: 'Branches',
  b: `<p>A <b>branch</b> is a parallel line of work. <code>main</code> is the shared line; you build features on your own branch and merge back through a pull request.</p>`,
  ex: { l: 'bash', c: `
git checkout main && git pull
git checkout -b feature/APP-1234-list-description
# ...work, commit...
git push -u origin feature/APP-1234-list-description` },
  x: { q: 'Which flag creates a new branch with git checkout?', a: ['-b'], h: 'b for branch.' } },

{ id: 'merge-rebase', t: 'Merge vs Rebase',
  b: `<ul><li><b>Merge</b> joins two histories with a merge commit. Safe; keeps everything as it happened.</li><li><b>Rebase</b> replays your commits on top of the latest main. Cleaner history, but it rewrites your commits.</li></ul>
<p><b>Rule:</b> never rebase commits other people already pulled.</p>`,
  ex: { l: 'bash', c: `
git fetch origin
git rebase origin/main      # put my work on top of the latest main
# or
git merge origin/main` },
  x: { q: 'Which one rewrites your commits: merge or rebase?', a: ['rebase'], h: 'It "re-bases" them.' } },

{ id: 'conflicts', t: 'Resolving Conflicts',
  b: `<p>A <b>conflict</b> happens when two branches changed the same lines. Git marks them; you choose the result.</p>
<ol><li>Open the file and find <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>, <code>=======</code>, <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>.</li><li>Keep the right code, delete the markers.</li><li><code>git add</code> the file, then continue the merge or rebase.</li><li>Run the tests before pushing.</li></ol>`,
  x: { q: 'After fixing a conflicted file, which command marks it resolved?', a: ['git add'], h: 'Stage it.' } },

{ id: 'hooks', t: 'Hooks and Commit Conventions',
  b: `<p><b>Git hooks</b> are scripts that run on commit or push: lint, format, check the message.</p>
<p><b>Conventional commits</b>: <code>type(scope): summary</code>, with types like <code>feat</code>, <code>fix</code>, <code>refactor</code>, <code>test</code>, <code>chore</code>.</p>
<p>Never skip hooks with <code>--no-verify</code>; CI will fail on the same problems later.</p>`,
  ex: { l: 'text', c: `
[APP-6026] fix(web): keep pager inside the table footer` },
  x: { q: 'Which conventional-commit type is for a bug fix?', a: ['fix'], h: 'Three letters.' } },

{ id: 'prs', t: 'Pull Requests and Code Review',
  b: `<ul><li>Keep PRs small and focused on one thing.</li><li>Write what changed, why, and how you tested it. Add before/after screenshots for UI.</li><li>Run the same checks as CI before pushing.</li><li>Review others: look for missing tests, missing error handling, missing permission or tenant checks.</li></ul>`,
  x: { q: 'Should one PR mix a refactor, a feature and a bug fix? (yes/no)', a: ['no'], h: 'Small and focused.' } }
]},

/* =================== DOCKER =================== */
{ id: 'docker', name: 'Docker', level: 'int', blurb: 'Containers: images, Dockerfiles, layers, multi-stage builds, volumes, Compose.', lessons: [
{ id: 'intro', t: 'Docker Introduction',
  b: `<p>A <b>container</b> packs an app with everything it needs (OS files, runtime, libraries) and runs it isolated. It works the same on every machine.</p>
<div class="life"><b>Real-life example</b><p>Shipping containers: one standard steel box that any ship, crane or truck can carry, whatever is inside.</p></div>
<p><b>Container vs virtual machine:</b> a VM carries a whole operating system; a container shares the host's kernel, so it starts in seconds and uses far less memory.</p>`,
  ex: { l: 'bash', c: `
docker run --rm hello-world
docker run -d --name web -p 8080:80 nginx:1.27
docker ps
docker stop web` },
  x: { q: 'Does a container include its own OS kernel? (yes/no)', a: ['no'], h: 'It shares the host kernel.' } },

{ id: 'images', t: 'Images and Containers',
  b: `<ul><li>An <b>image</b> is a read-only template. A <b>container</b> is a running instance of it.</li><li>Images are named <code>registry/repo:tag</code>, e.g. <code>postgres:16</code>.</li><li><b>Pin tags.</b> <code>latest</code> changes under you.</li></ul>`,
  ex: { l: 'bash', c: `
docker pull postgres:16
docker images
docker run -d --name db -e POSTGRES_PASSWORD=dev -p 5432:5432 postgres:16
docker logs -f db
docker exec -it db psql -U postgres` },
  x: { q: 'Which command opens a shell or tool inside a running container? (docker ...)', a: ['docker exec', 'exec'], h: 'docker e...' } },

{ id: 'dockerfile', t: 'Writing a Dockerfile',
  b: `<p>A <b>Dockerfile</b> is the recipe for an image. Each instruction adds a <b>layer</b>.</p>
<div class="tw"><table><tr><th>Instruction</th><th>Does</th></tr><tr><td>FROM</td><td>Base image</td></tr><tr><td>WORKDIR</td><td>Folder for the next steps</td></tr><tr><td>COPY</td><td>Add files from your project</td></tr><tr><td>RUN</td><td>Run a command at build time</td></tr><tr><td>ENV</td><td>Set an environment variable</td></tr><tr><td>EXPOSE</td><td>Document the port</td></tr><tr><td>USER</td><td>Who the app runs as</td></tr><tr><td>CMD</td><td>What runs when the container starts</td></tr></table></div>`,
  ex: { l: 'dockerfile', c: `
FROM node:22-alpine
WORKDIR /app
COPY package.json bun.lock ./
RUN npm install -g bun && bun install --production --frozen-lockfile
COPY dist/ ./dist/
USER node
EXPOSE 3000
CMD ["node", "dist/main.js"]` },
  x: { q: 'Which instruction sets what runs when the container starts?', a: ['cmd'], h: 'C..' } },

{ id: 'layers', t: 'Layers and Build Cache',
  b: `<p>Docker caches each layer. If a layer's inputs didn't change, it is reused. Once one layer changes, every layer after it is rebuilt.</p>
<p><b>So order matters:</b> copy the lockfile and install packages <i>before</i> copying source code. Then a code change doesn't reinstall every package.</p>
<p>Use a <code>.dockerignore</code> to keep <code>node_modules</code>, <code>.git</code> and <code>.env</code> out of the build.</p>`,
  x: { q: 'Which file keeps folders like node_modules out of the Docker build?', a: ['.dockerignore', 'dockerignore'], h: '.docker...' } },

{ id: 'multistage', t: 'Multi-Stage Builds and Secrets',
  b: `<p>A <b>multi-stage</b> Dockerfile builds in one stage and copies only the result into a small final stage. Build tools and secrets never reach production.</p>
<p>Pass private registry tokens with a <b>BuildKit secret mount</b>. <code>COPY .npmrc</code> would bake the password into a layer forever.</p>`,
  ex: { l: 'dockerfile', c: `
FROM oven/bun:1 AS builder
WORKDIR /app
COPY package.json bun.lock ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc bun install --production --frozen-lockfile

FROM node:22-alpine AS production
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY dist/ ./dist/
USER node
CMD ["node", "dist/main.js"]` },
  x: { q: 'Which --mount type passes a secret only during the build?', a: ['secret', 'type=secret'], h: 'type=s...' } },

{ id: 'volumes', t: 'Volumes, Ports and Networks',
  b: `<ul><li><b>Ports</b>: <code>-p 5432:5432</code> maps host port to container port.</li><li><b>Volumes</b> keep data when a container is removed. Databases need one.</li><li><b>Networks</b>: containers on the same network reach each other by name (<code>postgres:5432</code>, not localhost).</li></ul>`,
  ex: { l: 'bash', c: `
docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:16
docker rm -f db          # container gone…
docker run -d --name db -v pgdata:/var/lib/postgresql/data -p 5432:5432 -e POSTGRES_PASSWORD=dev postgres:16
# …data still there` },
  x: { q: 'What keeps a database\'s data after its container is deleted?', a: ['volume', 'a volume', 'volumes'], h: 'v...' } },

{ id: 'compose', t: 'Docker Compose',
  b: `<p><b>Compose</b> starts several containers from one YAML file: databases, queues, caches.</p>
<p><b>Healthchecks</b> let other services wait until a dependency is really ready.</p>`,
  ex: { l: 'yaml', c: `
services:
  postgres:
    image: postgres:16
    ports: ["5432:5432"]
    environment: { POSTGRES_DB: app_dev, POSTGRES_PASSWORD: dev }
    volumes: [pgdata:/var/lib/postgresql/data]
    healthcheck:
      test: ["CMD", "pg_isready", "-U", "postgres"]
      interval: 5s
  rabbitmq:
    image: rabbitmq:3.13-management
    ports: ["5672:5672", "15672:15672"]
volumes:
  pgdata:` },
  x: { q: 'Which command starts all Compose services in the background? (docker compose ...)', a: ['docker compose up -d', 'up -d'], h: 'up, detached' } }
]},

/* =================== KUBERNETES =================== */
{ id: 'k8s', name: 'Kubernetes', level: 'adv', blurb: 'Running containers at scale: pods, deployments, services, ingress, probes, scaling.', lessons: [
{ id: 'intro', t: 'Kubernetes Introduction',
  b: `<p><b>Kubernetes</b> (K8s) runs containers across many machines. You describe the <b>desired state</b> ("3 copies of tasks-api"), and Kubernetes keeps reality matching it.</p>
<ul><li><b>Control plane</b>: the brain (API server, scheduler, controllers).</li><li><b>Nodes</b>: machines that run your containers.</li><li><b>kubectl</b>: your command-line remote.</li></ul>
<div class="life"><b>Real-life example</b><p>A restaurant chain manager. You say "always 2 cooks here". If one falls sick, the manager hires another without being asked.</p></div>`,
  x: { q: 'Which CLI tool talks to a Kubernetes cluster?', a: ['kubectl'], h: 'kube...' } },

{ id: 'pods', t: 'Pods',
  b: `<p>A <b>pod</b> is the smallest unit: one container (sometimes a few) with its own IP. Pods are <b>disposable</b>; Kubernetes replaces them freely. Never rely on one pod staying alive.</p>`,
  ex: { l: 'bash', c: `
kubectl get pods -n tasks
kubectl describe pod tasks-api-7c9f-abcde -n tasks   # events, restarts, why it failed
kubectl logs tasks-api-7c9f-abcde -n tasks --tail=100
kubectl logs tasks-api-7c9f-abcde -n tasks --previous # logs of the crashed container` },
  x: { q: 'Which kubectl command shows a pod\'s events and restart reasons?', a: ['kubectl describe pod', 'describe'], h: 'kubectl d...' } },

{ id: 'deployments', t: 'Deployments and Rolling Updates',
  b: `<p>A <b>Deployment</b> keeps N identical pods running and updates them gradually.</p>
<ul><li><code>maxSurge</code>: extra pods allowed during an update.</li><li><code>maxUnavailable</code>: pods allowed to be down.</li><li>During a rolling update <b>old and new versions run together</b>, so APIs and DB changes must work with both.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: apps/v1
kind: Deployment
metadata: { name: tasks-api }
spec:
  replicas: 2
  strategy: { rollingUpdate: { maxSurge: 1, maxUnavailable: 50% } }
  selector: { matchLabels: { app: tasks-api } }
  template:
    metadata: { labels: { app: tasks-api } }
    spec:
      containers:
        - name: tasks-api
          image: myregistry.azurecr.io/tasks/tasks-api:1.4.0-7ce17b4
          env: [{ name: APP_ROLE, value: api }]` },
  x: { q: 'During a rolling update, can old and new pods run at the same time? (yes/no)', a: ['yes'], h: 'That is the "rolling" part.' } },

{ id: 'services', t: 'Services and Ingress',
  b: `<ul><li>A <b>Service</b> gives a stable name and port in front of changing pods: <code>http://tasks-api.tasks.svc.cluster.local</code>.</li><li>An <b>Ingress</b> routes outside HTTPS traffic by host and path to Services.</li></ul>`,
  ex: { l: 'yaml', c: `
apiVersion: networking.k8s.io/v1
kind: Ingress
spec:
  ingressClassName: nginx
  rules:
    - http:
        paths:
          - { path: /app, pathType: Prefix, backend: { service: { name: web, port: { number: 8080 } } } }
          - { path: /api,   pathType: Prefix, backend: { service: { name: tasks-api, port: { number: 3000 } } } }` },
  x: { q: 'Which object routes outside HTTP traffic to services by path?', a: ['ingress'], h: 'The way in.' } },

{ id: 'config', t: 'ConfigMaps and Secrets',
  b: `<p><b>ConfigMaps</b> hold settings; <b>Secrets</b> hold passwords and keys. Both become env vars or files inside pods.</p>
<p>Kubernetes Secrets are only base64-encoded, not encrypted by default. Limit who can read them.</p>`,
  ex: { l: 'yaml', c: `
env:
  - name: DB_HOST
    valueFrom: { configMapKeyRef: { name: service-config, key: DB_HOST } }
  - name: DB_PASSWORD
    valueFrom: { secretKeyRef: { name: app-db, key: password } }` },
  x: { q: 'Which object stores passwords for pods?', a: ['secret', 'secrets'], h: 'S...' } },

{ id: 'probes', t: 'Health Probes',
  b: `<ul><li><b>startupProbe</b>: has it finished starting? Other probes wait for it.</li><li><b>readinessProbe</b>: can it take traffic now? If not, it is removed from the Service.</li><li><b>livenessProbe</b>: is it stuck? If so, restart it.</li></ul>`,
  ex: { l: 'yaml', c: `
startupProbe:   { httpGet: { path: /api/health/live,  port: 3000 }, periodSeconds: 10, failureThreshold: 30 }
readinessProbe: { httpGet: { path: /api/health/ready, port: 3000 }, periodSeconds: 10 }
livenessProbe:  { httpGet: { path: /api/health/live,  port: 3000 }, periodSeconds: 20 }` },
  x: { q: 'Which probe removes a pod from traffic without restarting it?', a: ['readiness', 'readinessprobe', 'readiness probe'], h: 'Is it ready?' } },

{ id: 'resources', t: 'Resources, OOMKilled and Autoscaling',
  b: `<ul><li><b>requests</b>: what the pod is guaranteed. Used to place it on a node.</li><li><b>limits</b>: the maximum. Over the memory limit → the pod is killed (<b>OOMKilled</b>).</li><li><code>500m</code> CPU = half a core.</li><li><b>HPA</b> (Horizontal Pod Autoscaler) adds or removes pods based on CPU or memory.</li><li><b>PDB</b> (PodDisruptionBudget) keeps a minimum running during node maintenance.</li></ul>`,
  ex: { l: 'yaml', c: `
resources:
  requests: { cpu: 1000m, memory: 2Gi }
  limits:   { cpu: 2000m, memory: 4Gi }` },
  x: { q: 'What status does a pod get when it uses more memory than its limit?', a: ['oomkilled'], h: 'Out Of Memory...' } },

{ id: 'debug', t: 'Debugging with kubectl',
  b: `<ol><li><code>kubectl get pods</code>: look at STATUS and RESTARTS.</li><li><code>kubectl describe pod</code>: read Events at the bottom.</li><li><code>kubectl logs --previous</code>: why the last container died.</li><li><code>kubectl get events --sort-by=.lastTimestamp</code>.</li><li><code>kubectl port-forward svc/tasks-api 3000:3000</code>: call a service from your laptop.</li></ol>
<div class="tw"><table><tr><th>Status</th><th>Usually means</th></tr><tr><td>ImagePullBackOff</td><td>Wrong image tag or registry credentials</td></tr><tr><td>CrashLoopBackOff</td><td>App starts then crashes; read the logs</td></tr><tr><td>Pending</td><td>No node has enough CPU/memory</td></tr><tr><td>OOMKilled</td><td>Memory limit too low or a leak</td></tr></table></div>`,
  x: { q: 'A pod keeps starting and crashing. What is that status called?', a: ['crashloopbackoff'], h: 'CrashLoop...' } }
]},

/* =================== HELM =================== */
{ id: 'helm', name: 'Helm', level: 'adv', blurb: 'Templated Kubernetes: charts, values per environment, upgrades and rollbacks.', lessons: [
{ id: 'intro', t: 'Helm Introduction',
  b: `<p><b>Helm</b> is a package manager for Kubernetes. A <b>chart</b> is a folder of templated YAML; <b>values</b> fill in the blanks per environment.</p>
<div class="life"><b>Real-life example</b><p>A wedding card template: same design, different names and dates for each couple.</p></div>`,
  ex: { l: 'text', c: `
charts/tasks/
  Chart.yaml            # name, version
  default-values.yaml
  values-dev.yaml       # per-environment overrides
  values-prod.yaml
  values.schema.json    # rejects invalid values
  templates/
    deployment.yaml
    service.yaml
    ingress.yaml
    hpa.yaml
    _helpers.tpl` },
  x: { q: 'What is a packaged set of templated Kubernetes files called in Helm?', a: ['chart', 'a chart', 'helm chart'], h: 'Ships carry ... charts.' } },

{ id: 'templates', t: 'Templates and Values',
  b: `<p>Templates use Go templating: <code>{{ .Values.x }}</code>, <code>if</code>, <code>range</code>, and helpers from <code>_helpers.tpl</code>.</p>
<ul><li><code>required</code> fails loudly if a value is missing.</li><li><code>toYaml ... | nindent 8</code> inserts a block at the right indentation.</li><li>Careful: <code>default</code> treats <code>false</code> and <code>0</code> as empty.</li></ul>`,
  ex: { l: 'yaml', c: `
# templates/deployment.yaml (simplified)
spec:
  replicas: {{ .Values.replicas | default 1 }}
  template:
    spec:
      containers:
        - name: {{ .Chart.Name }}
          image: "{{ .Values.global.registry }}/{{ .Values.image }}:{{ required "version is required" .Values.version }}"
          resources:
            {{- toYaml .Values.resources | nindent 12 }}` },
  x: { q: 'Which Helm function fails the render if a value is missing?', a: ['required'], h: 'r...' } },

{ id: 'environments', t: 'One Chart, Many Environments',
  b: `<p>Keep one chart. Put differences (replicas, URLs, feature flags, resources) in a values file per environment.</p>`,
  ex: { l: 'bash', c: `
helm template charts/tasks -f charts/tasks/values-dev.yaml > /tmp/dev.yaml
helm template charts/tasks -f charts/tasks/values-prod.yaml > /tmp/prod.yaml
diff /tmp/dev.yaml /tmp/prod.yaml` },
  x: { q: 'Which helm command renders YAML locally without installing?', a: ['helm template', 'template'], h: 'helm t...' } },

{ id: 'lifecycle', t: 'Install, Upgrade, Rollback',
  b: `<ul><li><code>helm upgrade --install</code>: install or update a release.</li><li><code>helm history</code>: past revisions.</li><li><code>helm rollback release N</code>: go back to revision N.</li><li><code>--atomic</code>: roll back automatically if the upgrade fails.</li></ul>`,
  ex: { l: 'bash', c: `
helm upgrade --install tasks charts/tasks -n tasks -f charts/tasks/values-dev.yaml --atomic --timeout 10m
helm history tasks -n tasks
helm rollback tasks 41 -n tasks` },
  x: { q: 'Which command goes back to an earlier release revision?', a: ['helm rollback', 'rollback'], h: 'roll it back' } }
]},

/* =================== CI/CD =================== */
{ id: 'cicd', name: 'CI/CD', level: 'adv', blurb: 'Pipelines, quality gates, artifacts, versioning and deployment strategies.', lessons: [
{ id: 'intro', t: 'CI and CD',
  b: `<ul><li><b>Continuous Integration</b>: every push is built, linted and tested automatically. Main stays green.</li><li><b>Continuous Delivery</b>: every green build is ready to deploy. <b>Continuous Deployment</b>: it deploys automatically.</li></ul>
<div class="life"><b>Real-life example</b><p>A car assembly line with inspection stations. A failed check stops the line before the car leaves the factory.</p></div>`,
  x: { q: 'Which one automatically builds and tests every push: CI or CD?', a: ['ci'], h: 'Integration.' } },

{ id: 'pipelines', t: 'Pipelines and Jenkinsfiles',
  b: `<p>A <b>pipeline</b> is a list of <b>stages</b>; each stage runs <b>steps</b>. A failed step stops the pipeline. Jenkins pipelines are written in a <code>Jenkinsfile</code>.</p>`,
  ex: { l: 'groovy', c: `
pipeline {
  agent any
  stages {
    stage('Install') { steps { sh 'bun install --frozen-lockfile' } }
    stage('Gates')   { steps { sh 'bun run lint && bun run check:boundaries' } }
    stage('Test')    { steps { sh 'just test-all off' } }
    stage('Build')   { steps { sh 'node scripts/ci/build-image.mjs --push' } }
  }
}` },
  x: { q: 'In Jenkins, what is a named group of steps called?', a: ['stage', 'a stage'], h: 'st...' } },

{ id: 'gates', t: 'Quality Gates and Baselines',
  b: `<p>A <b>gate</b> is a check that must pass: lint, type check, tests, coverage, architecture rules.</p>
<p>On an old codebase, record today's findings in a <b>baseline</b> and fail only on new ones. Quality can only go up.</p>`,
  x: { q: 'What file records existing lint findings so only new ones fail?', a: ['baseline', 'a baseline', 'baseline file'], h: 'base...' } },

{ id: 'artifacts', t: 'Artifacts and Versioning',
  b: `<p>A build produces <b>artifacts</b>: Docker images, npm packages. Give each a unique, traceable version and never overwrite it.</p>
<ul><li><b>Semantic versioning</b> for libraries: MAJOR.MINOR.PATCH (breaking, feature, fix).</li><li>For images, include the commit hash in the tag.</li><li>Roll back by deploying an older tag.</li></ul>`,
  ex: { l: 'text', c: `
myregistry.azurecr.io/tasks/tasks-api:1.4.0-7ce17b4
                                     version     commit       stage.build` },
  x: { q: 'In semver 2.4.1, which number changes for a breaking change?', a: ['2', 'major', 'the first'], h: 'MAJOR.minor.patch' } },

{ id: 'strategies', t: 'Deployment Strategies',
  b: `<div class="tw"><table><tr><th>Strategy</th><th>How</th><th>Trade-off</th></tr>
<tr><td>Rolling</td><td>Replace pods a few at a time</td><td>Simple; old and new overlap</td></tr>
<tr><td>Blue-green</td><td>Run the new version beside the old, then switch all traffic</td><td>Instant rollback; double resources</td></tr>
<tr><td>Canary</td><td>Send 5% of traffic to the new version first</td><td>Safest; needs good metrics</td></tr>
<tr><td>Feature flags</td><td>Deploy code switched off; turn on later</td><td>Separates deploy from release</td></tr></table></div>`,
  x: { q: 'Which strategy sends a small share of traffic to the new version first?', a: ['canary'], h: 'A bird in a coal mine.' } },

{ id: 'monorepo', t: 'Monorepo: Build Only What Changed',
  b: `<p>In a monorepo, compute the <b>affected</b> projects from the dependency graph, then build and test only those.</p>`,
  ex: { l: 'bash', c: `
just affected
node tools/vp-migration/affected-projects.mjs --base=origin/main --with-script=docker-build
node tools/vp-migration/derive-graph.mjs --json | head` },
  x: { q: 'What do we call the projects touched by a change, directly or through dependencies?', a: ['affected', 'affected projects'], h: 'af...' } }
]},

/* =================== AZURE =================== */
{ id: 'azure', name: 'Cloud & Azure', level: 'adv', blurb: 'Regions, resource groups, ACR, AKS, identities and cost basics.', lessons: [
{ id: 'basics', t: 'Cloud Basics',
  b: `<p>The <b>cloud</b> rents you computers, storage and managed services by the hour.</p>
<ul><li><b>IaaS</b>: raw machines. <b>PaaS</b>: managed platforms (databases, Kubernetes). <b>SaaS</b>: finished apps.</li><li><b>Region</b>: a data-centre location. <b>Availability zone</b>: separate buildings in a region.</li><li>In Azure, everything lives in a <b>resource group</b>.</li></ul>`,
  x: { q: 'In Azure, what container groups related resources? (two words)', a: ['resource group', 'resource groups'], h: 'resource ...' } },

{ id: 'acr', t: 'Azure Container Registry',
  b: `<p><b>ACR</b> stores your Docker images privately. Kubernetes pulls from it using an image pull secret.</p>`,
  ex: { l: 'bash', c: `
az acr login --name myregistry
docker push myregistry.azurecr.io/tasks/tasks-api:<tag>
az acr repository show-tags --name myregistry --repository tasks/tasks-api --top 5 --orderby time_desc` },
  x: { q: 'What does ACR stand for? (three words)', a: ['azure container registry'], h: 'Azure C... R...' } },

{ id: 'aks', t: 'Azure Kubernetes Service',
  b: `<p><b>AKS</b> is managed Kubernetes: Azure runs the control plane; you run your workloads on node pools.</p>`,
  ex: { l: 'bash', c: `
az login --service-principal -u "$AZURE_SP_ID" -p "$AZURE_SP_SECRET" --tenant "$AZURE_TENANT"
az aks get-credentials --resource-group "$AKS_RESOURCE_GROUP" --name "$AKS_CLUSTER_NAME"
kubectl get nodes` },
  x: { q: 'Which az command downloads cluster credentials for kubectl? (az aks ...)', a: ['az aks get-credentials', 'get-credentials'], h: 'get-...' } },

{ id: 'identity', t: 'Identities and Least Privilege',
  b: `<ul><li>A <b>service principal</b> is an identity for a program (like a CI pipeline), not a person.</li><li><b>Least privilege</b>: give each identity only the permissions it needs, in the scope it needs.</li><li>Store secrets in a vault or CI credentials store, never in the repo.</li></ul>`,
  x: { q: 'What is an Azure identity for a program, not a person? (two words)', a: ['service principal'], h: 'service ...' } },

{ id: 'cost', t: 'Cost and Sizing',
  b: `<ul><li>You pay for what is <b>allocated</b>, not what is used. Over-sized requests waste money.</li><li>Scale down dev environments outside working hours.</li><li>Tag resources by team and environment so bills are traceable.</li></ul>`,
  x: { q: 'Do you pay for what a pod requests or what it actually uses? (requests/usage)', a: ['requests', 'what it requests', 'allocated'], h: 'Allocated capacity.' } }
]},

/* =================== OBSERVABILITY =================== */
{ id: 'observability', name: 'Observability', level: 'adv', blurb: 'Logs, metrics, traces with OpenTelemetry and SigNoz; alerts and incidents.', lessons: [
{ id: 'intro', t: 'Three Signals',
  b: `<ul><li><b>Logs</b>: events with detail. Answer <i>why</i>.</li><li><b>Metrics</b>: numbers over time. Answer <i>that</i> something is wrong.</li><li><b>Traces</b>: one request's journey across services. Answer <i>where</i>.</li></ul>
<div class="life"><b>Real-life example</b><p>A hospital: the heart monitor (metrics) beeps, the patient's journey (trace) shows the slow department, the nurse's notes (logs) explain why.</p></div>`,
  x: { q: 'Which signal shows where one request spent its time?', a: ['traces', 'trace', 'tracing'], h: 'It traces a path.' } },

{ id: 'logging', t: 'Structured Logging',
  b: `<p>Log JSON with fields, not free text, so you can filter by <code>tenantId</code> or <code>requestId</code>.</p>
<ul><li>Levels: error, warn, info, debug.</li><li>Log the error message and stack, plus context ids.</li><li>Never log passwords, tokens or personal data.</li><li>Never swallow errors with an empty catch.</li></ul>`,
  ex: { l: 'ts', c: `
this.logger.error({ err, tenantId, processInstanceId }, 'Failed to start process');` },
  x: { q: 'Which log level is for "something needs action now"?', a: ['error'], h: 'The most serious usual level.' } },

{ id: 'otel', t: 'OpenTelemetry',
  b: `<p><b>OpenTelemetry</b> (OTel) is the open standard for collecting traces, metrics and logs. <b>Auto-instrumentation</b> records HTTP, database and queue calls without code changes.</p>
<ul><li>A <b>trace</b> is made of <b>spans</b>: HTTP handler → SQL query → publish → consumer.</li><li>Context travels in headers, so one trace crosses services and queues.</li><li>Data goes to a <b>collector</b> over OTLP (port 4318 HTTP / 4317 gRPC).</li></ul>`,
  x: { q: 'What is one timed step inside a trace called?', a: ['span', 'a span'], h: 's...' } },

{ id: 'signoz', t: 'Dashboards with SigNoz',
  b: `<p><b>SigNoz</b> is an open-source observability UI built on ClickHouse. It shows traces, logs and metrics together.</p>`,
  ex: { l: 'bash', c: `
just signoz-up          # UI at http://localhost:8080, OTLP on 4318/4317
just signoz-dashboards  # import dashboards
just signoz-down` },
  x: { q: 'Which port does the local SigNoz UI use?', a: ['8080'], h: '80__' } },

{ id: 'slo', t: 'Alerts and SLOs',
  b: `<ul><li><b>SLI</b>: a measured number, e.g. "% of requests under 500 ms".</li><li><b>SLO</b>: the target, e.g. "99% of requests under 500 ms over 30 days".</li><li><b>Error budget</b>: the 1% you are allowed to miss.</li><li>Alert on symptoms users feel (errors, latency), not on every CPU spike.</li></ul>`,
  x: { q: 'What do we call the target for a reliability number? (3 letters)', a: ['slo'], h: 'Service Level O...' } },

{ id: 'incidents', t: 'Incident Response',
  b: `<ol><li><b>Detect</b>: an alert or a user report.</li><li><b>Mitigate first</b>: roll back, scale up, switch off a feature. Fix the root cause later.</li><li><b>Communicate</b>: one channel, regular updates.</li><li><b>Investigate</b>: metrics → traces → logs.</li><li><b>Post-incident review</b>: what happened, why, and what stops it next time. Blame systems, not people.</li></ol>`,
  x: { q: 'In an incident, what comes first: root-cause fix or mitigation?', a: ['mitigation', 'mitigate'], h: 'Stop the bleeding.' } }
]}
]}]);
